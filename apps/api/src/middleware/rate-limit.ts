import type { Context } from "hono"
import { createMiddleware } from "hono/factory"

import type { AppContext, Bindings } from "../types/env"
import { ApiError } from "../utils/apiError"
import { logger } from "../utils/logger"

const policies = {
  directory: "LIMIT_DIRECTORY",
  search: "LIMIT_SEARCH",
  auth: "LIMIT_AUTH",
  review: "LIMIT_REVIEW",
  contribution: "LIMIT_CONTRIBUTION",
  correction: "LIMIT_CORRECTION",
  upload: "LIMIT_UPLOAD",
  adminRead: "LIMIT_ADMIN_READ",
  adminWrite: "LIMIT_ADMIN_WRITE",
  mobileStart: "LIMIT_MOBILE_START",
  mobileExchange: "LIMIT_MOBILE_EXCHANGE",
} as const satisfies Record<string, keyof Bindings>

type Policy = keyof typeof policies

export async function enforceRateLimit(c: Context<AppContext>, policy: Policy) {
  const binding = c.env?.[policies[policy]]
  const deployed =
    c.env?.APP_ENV === "production" || c.env?.APP_ENV === "staging"
  if (!binding && !deployed) return

  // Cloudflare supplies the address on edge requests. Locally use one bucket.
  // Never key a counter on query, body, arbitrary forwarding headers or URL.
  const ip = c.req.raw.cf ? c.req.header("CF-Connecting-IP") : undefined
  const user = c.get("user")
  const key = user ? `user:${user.id}` : ip ? `ip:${ip}` : "anonymous"
  let outcome: RateLimitOutcome | undefined
  try {
    outcome = await binding?.limit({ key })
  } catch {
    // The same failure policy applies to missing bindings and runtime errors.
  }
  if (!outcome) {
    logger.warn("Rate limit unavailable", {
      policy,
      requestId: c.get("requestId"),
    })
    if (policy === "directory" || policy === "search") return
    c.header("Retry-After", "60")
    throw ApiError.serviceUnavailable()
  }
  if (!outcome.success) {
    logger.warn("Rate limit rejected", {
      policy,
      requestId: c.get("requestId"),
    })
    c.header("Retry-After", "60")
    throw ApiError.tooManyRequests()
  }
}

export const rateLimit = (policy: Policy) =>
  createMiddleware<AppContext>(async (c, next) => {
    await enforceRateLimit(c, policy)
    await next()
  })

export const limitPublicReads = createMiddleware<AppContext>(
  async (c, next) => {
    if (c.req.method === "GET" || c.req.method === "HEAD") {
      const segment = c.req.path.split("/")[3]
      if (
        segment &&
        !["emergency", "ambulances", "health", "ready", "admin"].includes(
          segment,
        ) &&
        c.req.path !== "/api/v1/hospital/contacts"
      ) {
        await enforceRateLimit(c, segment === "search" ? "search" : "directory")
      }
    }
    await next()
  },
)

export const limitAdmin = createMiddleware<AppContext>(async (c, next) => {
  const policy =
    c.req.method === "GET" || c.req.method === "HEAD"
      ? "adminRead"
      : c.req.method === "POST" && c.req.path === "/api/v1/admin/files/upload"
        ? "upload"
        : "adminWrite"
  await enforceRateLimit(c, policy)
  await next()
})
