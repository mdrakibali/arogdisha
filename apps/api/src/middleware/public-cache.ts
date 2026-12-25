import type { Context } from "hono"
import { createMiddleware } from "hono/factory"
import { z } from "zod"

import type { AppContext } from "../types/env"
import { logger } from "../utils/logger"
import {
  cacheEntryKey,
  cacheGenerationKey,
  publicCachePolicy,
  type CachePolicy,
} from "./public-cache-keys"

const maxCacheBytes = 65_536
const entrySchema = z.object({
  expiresAt: z.number(),
  generation: z.string().min(1).max(80),
  body: z.string().max(maxCacheBytes),
})
const mutationMethods = new Set(["POST", "PUT", "PATCH", "DELETE"])
const encoder = new TextEncoder()

async function readGeneration(cache: KVNamespace, group: string) {
  return (await cache.get(cacheGenerationKey(group))) ?? "0"
}

export function invalidationGroups(path: string) {
  if (path.startsWith("/api/v1/reviews") || path.includes("/admin/reviews"))
    return ["ratings"]
  if (path.startsWith("/api/v1/contributions"))
    return path.endsWith("/votes") ? ["doctors"] : []
  if (!path.startsWith("/api/v1/admin/")) return []
  if (path.includes("/admin/specialties")) return ["specialties", "doctors"]
  if (path.includes("/admin/tests") || path.includes("/admin/test-prices"))
    return ["tests"]
  if (path.includes("/admin/doctors") || path.includes("/admin/chambers"))
    return ["doctors"]
  if (path.includes("/admin/facilities") || path.includes("/admin/files"))
    return ["clinics", "pharmacies", "bloodBanks", "hospital", "doctors"]
  if (path.includes("/admin/verification"))
    return [
      "doctors",
      "clinics",
      "pharmacies",
      "bloodBanks",
      "hospital",
      "tests",
    ]
  if (path.includes("/admin/contributions/") && path.endsWith("/approve"))
    return [
      "specialties",
      "tests",
      "doctors",
      "clinics",
      "pharmacies",
      "bloodBanks",
      "hospital",
    ]
  return []
}

async function rotateGroups(
  cache: KVNamespace,
  groups: readonly string[],
  requestId: string,
) {
  const token = crypto.randomUUID()
  const write = () =>
    Promise.allSettled(
      groups.map((group) => cache.put(cacheGenerationKey(group), token)),
    )
  let results = await write()
  if (results.some((result) => result.status === "rejected")) {
    results = await write()
  }
  if (results.some((result) => result.status === "rejected"))
    logger.warn("Public cache invalidation failed", { requestId })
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
    const policy = publicCachePolicy(new URL(c.req.url))
    if (!policy) return next()

    const metrics = {
      route: new URL(c.req.url).pathname,
      requestId: c.get("requestId"),
    }
    let generation: string
    let key: string
    try {
      generation = await readGeneration(cache, policy.group)
      key = cacheEntryKey(policy, generation)
      const entry = entrySchema.safeParse(await cache.get(key, "json"))
      if (
        entry.success &&
        entry.data.generation === generation &&
        entry.data.expiresAt > Date.now()
      ) {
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
    await storePublicResponse(c, cache, policy, generation, key, expiresAt)
  },
)

async function storePublicResponse(
  c: Context<AppContext>,
  cache: KVNamespace,
  policy: CachePolicy,
  generation: string,
  key: string,
  expiresAt: number,
) {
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
    if ((await readGeneration(cache, policy.group)) !== generation) return
    const body = await c.res.clone().text()
    if (encoder.encode(body).byteLength > maxCacheBytes) return
    await cache.put(key, JSON.stringify({ expiresAt, generation, body }), {
      expirationTtl: Math.max(policy.ttl, 60),
    })
  } catch {
    logger.warn("Public cache fill failed", {
      route: new URL(c.req.url).pathname,
      requestId: c.get("requestId"),
    })
  }
}

export const invalidatePublicCatalog = createMiddleware<AppContext>(
  async (c, next) => {
    await next()
    const cache = c.env?.CACHE
    if (!cache || !mutationMethods.has(c.req.method) || !c.res.ok) return
    const groups = invalidationGroups(c.req.path)
    if (groups.length === 0) return
    try {
      await rotateGroups(cache, groups, c.get("requestId"))
    } catch {
      logger.warn("Public cache invalidation failed", {
        requestId: c.get("requestId"),
      })
    }
  },
)
