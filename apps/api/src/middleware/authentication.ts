import { createMiddleware } from "hono/factory"
import type { Context, Next } from "hono"

import { createDatabaseConnection } from "../db"
import { createAuth } from "../lib/auth/auth"
import { resolveSessionOrigin } from "../lib/auth/auth.config"
import {
  resolveBetterAuthSession,
  resolveJwtSession,
} from "../lib/auth/authenticated-session"
import {
  getCredential,
  requireCookieWriteOrigin,
} from "../lib/auth/credentials"
import type { AppContext } from "../types/env"
import { ApiError } from "../utils/apiError"

async function authenticate(
  c: Context<AppContext>,
  next: Next,
  required: boolean,
) {
  const credential = getCredential(c)
  if (!credential) {
    if (required) throw ApiError.unauthorized()
    return next()
  }
  c.header("Cache-Control", "private, no-store")
  if (credential.type === "cookie") requireCookieWriteOrigin(c)

  const existing = c.get("db")
  const conn = existing ? undefined : await createDatabaseConnection(c.env)
  const db = existing ?? conn?.db
  if (!db) throw ApiError.internal()
  try {
    const auth = createAuth(c.env, db, resolveSessionOrigin(c.env, c.req.url))
    const resolved =
      credential.type === "jwt"
        ? await resolveJwtSession(auth, db, credential.value)
        : await resolveBetterAuthSession(auth, c.req.raw.headers)

    if (!resolved) {
      if (required) throw ApiError.unauthorized()
      return await next()
    }
    if (resolved.user.status !== "ACTIVE") {
      throw ApiError.forbidden("আপনার অ্যাকাউন্টটি স্থগিত করা হয়েছে।")
    }

    c.set("user", resolved.user)
    c.set("session", resolved.session)
    c.set("db", db)
    await next()
  } finally {
    await conn?.close()
  }
}

export const optionalAuth = createMiddleware<AppContext>((c, next) =>
  authenticate(c, next, false),
)
export const requireAuth = createMiddleware<AppContext>((c, next) =>
  authenticate(c, next, true),
)
export const requireActiveUser = requireAuth
