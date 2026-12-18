import { createMiddleware } from "hono/factory"

import { createDatabaseConnection } from "../db"
import { createAuth } from "../lib/auth/auth"
import type { AppContext, AuthSession, AuthUser } from "../types/env"
import { ApiError } from "../utils/apiError"

async function resolveVerifiedSession(
  c: Parameters<Parameters<typeof createMiddleware<AppContext>>[0]>[0],
) {
  const cookie = c.req.header("cookie")
  if (!cookie) {
    return null
  }

  const conn = await createDatabaseConnection(c.env)
  try {
    const auth = createAuth(c.env, conn.db)
    const result = await auth.api.getSession({
      headers: c.req.raw.headers,
    })

    if (!result?.user || !result?.session) {
      return null
    }

    return {
      user: result.user as unknown as AuthUser,
      session: result.session as unknown as AuthSession,
    }
  } finally {
    await conn.close()
  }
}

export const optionalAuth = createMiddleware<AppContext>(async (c, next) => {
  try {
    const resolved = await resolveVerifiedSession(c)
    if (resolved && resolved.user.status === "ACTIVE") {
      c.set("user", resolved.user)
      c.set("session", resolved.session)
    }
  } catch {
    // Non-blocking for optional auth routes
  }
  await next()
})

export const requireAuth = createMiddleware<AppContext>(async (c, next) => {
  const resolved = await resolveVerifiedSession(c)
  if (!resolved) {
    throw ApiError.unauthorized()
  }

  if (resolved.user.status !== "ACTIVE") {
    throw ApiError.forbidden("আপনার অ্যাকাউন্টটি স্থগিত করা হয়েছে।")
  }

  c.set("user", resolved.user)
  c.set("session", resolved.session)
  await next()
})

export const requireActiveUser = requireAuth

