import type { Context } from "hono"
import { createMiddleware } from "hono/factory"

import type { AppContext, Bindings } from "../types/env"
import { ApiError } from "../utils/apiError"
import { logger } from "../utils/logger"

const policies = {
  directory: "LIMIT_DIRECTORY",
  search: "LIMIT_SEARCH",
  emergency: "LIMIT_EMERGENCY",
  auth: "LIMIT_AUTH",
  review: "LIMIT_REVIEW",
  contribution: "LIMIT_CONTRIBUTION",
  correction: "LIMIT_CORRECTION",
  upload: "LIMIT_UPLOAD",
  adminRead: "LIMIT_ADMIN_READ",
  adminWrite: "LIMIT_ADMIN_WRITE",
  mobileStart: "LIMIT_MOBILE_START",
  mobileExchange: "LIMIT_MOBILE_EXCHANGE",
  assistant: "LIMIT_ASSISTANT",
  cutout: "LIMIT_CUTOUT",
} as const satisfies Record<string, keyof Bindings>

type Policy = keyof typeof policies
type Identity = "auto" | "ip" | "user"
const failOpen = new Set<Policy>(["directory", "search", "emergency"])

function clientIdentity(c: Context<AppContext>, identity: Identity) {
  const ip = c.req.raw.cf ? c.req.header("CF-Connecting-IP") : undefined
  const user = c.get("user")
  if (identity === "user") {
    if (!user) throw ApiError.unauthorized()
    return `user:${user.id}`
  }
  if (identity === "ip") return ip ? `ip:${ip}` : "anonymous"
  return user ? `user:${user.id}` : ip ? `ip:${ip}` : "anonymous"
}

export async function enforceRateLimit(
  c: Context<AppContext>,
  policy: Policy,
  identity: Identity = "auto",
) {
  const binding = c.env?.[policies[policy]]
  const deployed =
    c.env?.APP_ENV === "production" || c.env?.APP_ENV === "staging"
  if (!binding && !deployed) return

  const key = clientIdentity(c, identity)
  let outcome: RateLimitOutcome | undefined
  try {
    outcome = await binding?.limit({ key })
  } catch {
    // Missing bindings and runtime errors share the same failure policy.
  }
  if (!outcome) {
    logger.warn("Rate limit unavailable", {
      policy,
      requestId: c.get("requestId"),
    })
    if (failOpen.has(policy)) return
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

/** Keeps the cost of the model bounded however many visitors ask at once. */
export async function isWithinSharedLimit(env: Bindings) {
  const deployed = env.APP_ENV === "production" || env.APP_ENV === "staging"
  if (!env.LIMIT_ASSISTANT_TOTAL) return !deployed
  return env.LIMIT_ASSISTANT_TOTAL.limit({ key: "all" }).then(
    (outcome) => outcome.success,
    () => false,
  )
}

function adminPolicy(c: Context<AppContext>): Policy {
  if (c.req.method === "GET" || c.req.method === "HEAD") return "adminRead"
  if (c.req.method === "POST" && c.req.path === "/api/v1/admin/files/upload")
    return "upload"
  return "adminWrite"
}

export const limitPublicReads = createMiddleware<AppContext>(
  async (c, next) => {
    if (c.req.method === "GET" || c.req.method === "HEAD") {
      const segment = c.req.path.split("/")[3]
      if (
        segment &&
        !["health", "ready", "admin", "mobile-auth"].includes(segment)
      ) {
        if (
          segment === "emergency" ||
          segment === "ambulances" ||
          c.req.path === "/api/v1/hospital/contacts"
        )
          await enforceRateLimit(c, "emergency")
        else
          await enforceRateLimit(
            c,
            segment === "search" ? "search" : "directory",
          )
      }
    }
    await next()
  },
)

export const limitAdminPreAuth = createMiddleware<AppContext>(
  async (c, next) => {
    await enforceRateLimit(c, adminPolicy(c), "ip")
    await next()
  },
)

export const limitAdmin = createMiddleware<AppContext>(async (c, next) => {
  await enforceRateLimit(c, adminPolicy(c), "user")
  await next()
})
