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

  if ((env?.APP_ENV ?? "development") !== "production") {
    for (const devOrigin of DEV_TRUSTED_ORIGINS) {
      origins.add(devOrigin)
    }
  }

  return [...origins]
}

export function isSafeInternalRedirect(
  target: string | null | undefined,
  fallback = "/",
): string {
  if (!target) {
    return fallback
  }

  const trimmed = target.trim()
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback
  }

  return trimmed
}

