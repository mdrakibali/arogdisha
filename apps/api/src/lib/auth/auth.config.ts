import type { Bindings } from "../../types/env"
import { parseAllowedOrigins } from "../../middleware/cors.middleware"

const DEV_TRUSTED_ORIGINS = [
  "http://127.0.0.1:3000",
  "http://localhost:3000",
  "http://127.0.0.1:3001",
  "http://localhost:3001",
  "http://127.0.0.1:8787",
  "http://localhost:8787",
]

export function resolveTrustedOrigins(env?: Bindings): string[] {
  const origins = new Set<string>(
    parseAllowedOrigins(env?.CORS_ALLOWED_ORIGINS),
  )

  if (env?.WEB_APP_URL) origins.add(env.WEB_APP_URL.trim())
  if (env?.ADMIN_APP_URL) origins.add(env.ADMIN_APP_URL.trim())

  if (!isDeployedAuth(env)) {
    for (const devOrigin of DEV_TRUSTED_ORIGINS) {
      origins.add(devOrigin)
    }
  }

  return [...origins].filter((origin) => {
    try {
      const url = new URL(origin)
      return url.origin === origin &&
        (url.protocol === "https:" || (!isDeployedAuth(env) && url.protocol === "http:"))
    } catch {
      return false
    }
  })
}

export function isDeployedAuth(env?: Bindings) {
  return env?.APP_ENV === "production" || env?.APP_ENV === "staging"
}

export function resolveAuthOrigin(env: Bindings): string {
  const configured = env.BETTER_AUTH_URL ??
    (isDeployedAuth(env) ? "" : "http://127.0.0.1:8787")
  const url = URL.parse(configured)
  if (!url || url.origin !== configured ||
    (url.protocol !== "https:" && (isDeployedAuth(env) || url.protocol !== "http:"))) {
    throw new Error("[Auth] BETTER_AUTH_URL must be an explicit API origin.")
  }
  return url.origin
}

export function isSafeInternalRedirect(
  target: string | null | undefined,
  fallback = "/",
): string {
  if (!target) {
    return fallback
  }

  const trimmed = target.trim()
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || /[\\\r\n\t]/.test(trimmed)) {
    return fallback
  }

  return trimmed
}

export function isTrustedAuthRedirect(value: string, apiOrigin: string, origins: string[]) {
  if (/[\\\r\n\t]/.test(value)) return false
  if (value.startsWith("/")) return !value.startsWith("//")
  const url = URL.parse(value)
  return Boolean(url && !url.username && !url.password &&
    (url.origin === apiOrigin || origins.includes(url.origin)))
}

export const sessionSecurity = [{ cookieSession: [] }, { bearerSession: [] }, { accessJWT: [] }]
