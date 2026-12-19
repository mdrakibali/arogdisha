import { TestListQuerySchema } from "@arogdisha/contracts"
import { createMiddleware } from "hono/factory"
import { z } from "zod"

import type { AppContext } from "../types/env"
import { logger } from "../utils/logger"

const prefix = "public-catalog:v1:"
const testCategories = [
  "all",
  ...TestListQuerySchema.shape.category.unwrap().options,
]
const entrySchema = z.object({
  expiresAt: z.number(),
  body: z.string().max(65_536),
})

export function publicCacheKey(url: URL) {
  const path = url.pathname
  if (path === "/api/v1/upazilas" && !url.search)
    return { key: `${prefix}upazilas`, ttl: 3600 }
  if (path === "/api/v1/specialties" && !url.search)
    return { key: `${prefix}specialties`, ttl: 120 }
  if (path !== "/api/v1/tests") return

  const keys = new Set(["page", "limit", "category", "sort", "order"])
  const query: Record<string, string> = {}
  for (const [key, value] of url.searchParams) {
    if (!keys.delete(key)) return
    query[key] = value
  }
  const parsed = TestListQuerySchema.safeParse(query)
  if (!parsed.success) return
  const { page, limit, category, sort, order } = parsed.data
  if (page > 2 || limit !== 20 || sort !== "name" || order !== "asc") return
  return { key: `${prefix}tests:${category ?? "all"}:${page}`, ttl: 90 }
}

export const cachePublicCatalog = createMiddleware<AppContext>(
  async (c, next) => {
    const cache = c.env?.CACHE
    if (
      !cache ||
      c.req.method !== "GET" ||
      c.req.header("Authorization") ||
      c.req.header("Cookie") ||
      c.req.header("Range")
    )
      return next()
    const policy = publicCacheKey(new URL(c.req.url))
    if (!policy) return next()

    const metrics = {
      route: new URL(c.req.url).pathname,
      requestId: c.get("requestId"),
    }
    try {
      const entry = entrySchema.safeParse(await cache.get(policy.key, "json"))
      if (entry.success && entry.data.expiresAt > Date.now()) {
        logger.info("Public cache hit", metrics)
        return c.body(entry.data.body, 200, {
          "Content-Type": "application/json; charset=UTF-8",
        })
      }
    } catch {
      logger.warn("Public cache lookup failed", metrics)
      return next()
    }
    logger.info("Public cache miss", metrics)
    const expiresAt = Date.now() + policy.ttl * 1000
    await next()
    const headers = c.res.headers
    if (
      c.res.status !== 200 ||
      headers.has("Set-Cookie") ||
      c.get("user") ||
      !headers.get("content-type")?.startsWith("application/json") ||
      headers.get("cache-control")?.includes("private")
    )
      return
    try {
      const body = await c.res.clone().text()
      if (body.length > 65_536) return
      await cache.put(policy.key, JSON.stringify({ expiresAt, body }), {
        expirationTtl: policy.ttl,
      })
    } catch {
      logger.warn("Public cache fill failed", metrics)
    }
  },
)

export const invalidatePublicCatalog = createMiddleware<AppContext>(
  async (c, next) => {
    await next()
    const cache = c.env?.CACHE
    if (
      !cache ||
      !["POST", "PATCH", "DELETE"].includes(c.req.method) ||
      !c.res.ok
    )
      return
    const catalog = /^\/api\/v1\/admin\/(specialties|tests)(?:\/|$)/.exec(
      c.req.path,
    )?.[1]
    const keys =
      catalog === "specialties"
        ? [`${prefix}specialties`]
        : catalog === "tests"
          ? testCategories.flatMap((category) =>
              [1, 2].map((page) => `${prefix}tests:${category}:${page}`),
            )
          : []
    const results = await Promise.allSettled(
      keys.map((key) => cache.delete(key)),
    )
    if (results.some((result) => result.status === "rejected"))
      logger.warn("Public cache invalidation failed", {
        catalog,
        requestId: c.get("requestId"),
      })
  },
)
