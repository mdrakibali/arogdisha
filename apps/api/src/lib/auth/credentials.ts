import { getCookie } from "hono/cookie"
import type { Context } from "hono"

import type { AppContext } from "../../types/env"
import { ApiError } from "../../utils/apiError"
import { resolveAuthOrigin, resolveTrustedOrigins } from "./auth.config"

export function getCredential(c: Context<AppContext>) {
  const authorization = c.req.header("authorization")
  const cookie = getCookie(c, "better-auth.session_token")
  const secureCookie = getCookie(c, "__Secure-better-auth.session_token")
  if ((authorization && (cookie || secureCookie)) || (cookie && secureCookie)) {
    throw ApiError.badRequest("একটি সেশন পদ্ধতি ব্যবহার করুন।")
  }
  if (authorization) {
    const match = /^Bearer ([^\s,]+)$/i.exec(authorization)
    if (!match) throw ApiError.unauthorized()
    const value = match[1]
    return {
      type: value.split(".").length === 3 ? "jwt" : "bearer",
      value,
    } as const
  }
  if (cookie || secureCookie) return { type: "cookie" } as const
  return null
}

export function requireCookieWriteOrigin(c: Context<AppContext>) {
  if (["GET", "HEAD", "OPTIONS"].includes(c.req.method)) return
  const origin = c.req.header("origin")
  if (
    !origin ||
    (origin !== resolveAuthOrigin(c.env ?? {}) &&
      !resolveTrustedOrigins(c.env).includes(origin))
  ) {
    throw ApiError.forbidden()
  }
}
