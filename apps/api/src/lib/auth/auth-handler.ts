import type { Context } from "hono"

import { createDatabaseConnection } from "../../db"
import { enforceRateLimit } from "../../middleware/rate-limit"
import type { AppContext } from "../../types/env"
import { AUTH_BASE_PATH, createAuth } from "./auth"
import { resolveBetterAuthSession } from "./authenticated-session"
import { getCredential, requireCookieWriteOrigin } from "./credentials"

const sessionPaths = new Set([
  "/get-session",
  "/list-sessions",
  "/revoke-session",
  "/revoke-other-sessions",
  "/revoke-sessions",
  "/token",
])

export async function handleAuth(c: Context<AppContext>) {
  c.header("Cache-Control", "private, no-store")
  c.header("Referrer-Policy", "no-referrer")

  const credential = getCredential(c)
  if (credential?.type === "cookie") requireCookieWriteOrigin(c)
  if (credential?.type === "jwt") {
    return c.json(
      { code: "UNAUTHORIZED", message: "A session is required." },
      401,
    )
  }
  const path = c.req.path.slice(AUTH_BASE_PATH.length)
  if (c.req.method !== "GET" || sessionPaths.has(path)) {
    await enforceRateLimit(c, "auth")
  } else {
    await enforceRateLimit(c, "directory")
  }
  const conn = await createDatabaseConnection(c.env)
  try {
    const auth = createAuth(c.env, conn.db)
    if (credential && sessionPaths.has(path)) {
      const result = await resolveBetterAuthSession(auth, c.req.raw.headers)
      if (result?.user.status === "SUSPENDED") {
        return c.json({ code: "FORBIDDEN", message: "Account suspended." }, 403)
      }
    }
    const response = await auth.handler(c.req.raw)
    if (!response.headers.has("set-auth-token")) return response
    // Keep the signed session credential in the HttpOnly cookie.
    const headers = new Headers(response.headers)
    headers.delete("set-auth-token")
    headers.delete("access-control-expose-headers")
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    })
  } finally {
    await conn.close()
  }
}
