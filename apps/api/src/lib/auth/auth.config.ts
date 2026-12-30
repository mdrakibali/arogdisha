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

  const httpOrigins = [...origins].filter((origin) => {
    try {
      const url = new URL(origin)
      return (
        url.origin === origin &&
        (url.protocol === "https:" ||
          (!isDeployedAuth(env) && url.protocol === "http:"))
      )
    } catch {
      return false
    }
  })
  return [
    ...httpOrigins,
    ...parseMobileCallbackUrls(env?.MOBILE_AUTH_CALLBACK_URLS),
  ]
}

const LOCAL_APP_ENVS = new Set(["development", "test"])

/**
 * Allowlist, not denylist: only an unset or explicit `development`/`test`
 * APP_ENV is treated as local. A mistyped or unexpected value (for example
 * `prod`) fails closed to the strict deployed posture instead of silently
 * enabling dev secrets, localhost origins and plain-http callbacks.
 */
export function isDeployedAuth(env?: Bindings) {
  const appEnv = env?.APP_ENV?.trim()
  return appEnv !== undefined && !LOCAL_APP_ENVS.has(appEnv)
}

export function resolveAuthOrigin(env: Bindings): string {
  const configured =
    env.BETTER_AUTH_URL ?? (isDeployedAuth(env) ? "" : "http://127.0.0.1:8787")
  const url = URL.parse(configured)
  if (
    !url ||
    url.origin !== configured ||
    (url.protocol !== "https:" &&
      (isDeployedAuth(env) || url.protocol !== "http:"))
  ) {
    throw new Error("[Auth] BETTER_AUTH_URL must be an explicit API origin.")
  }
  return url.origin
}

/**
 * Web and Admin reach the API on their own hosts, so the session cookie stays
 * on the host that signed in and never reaches the other one. Only those two
 * exact origins count; any other host gets the API origin.
 */
export function resolveSessionOrigin(env: Bindings, requestUrl: string) {
  const { origin } = new URL(requestUrl)
  const own = [env.WEB_APP_URL, env.ADMIN_APP_URL].some(
    (url) => url?.trim() === origin,
  )
  return own && origin.startsWith("https://") ? origin : resolveAuthOrigin(env)
}

export function isSafeInternalRedirect(
  target: string | null | undefined,
  fallback = "/",
): string {
  if (!target) {
    return fallback
  }

  const trimmed = target.trim()
  if (
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    /[\\\r\n\t]/.test(trimmed)
  ) {
    return fallback
  }

  return trimmed
}

function hasControlCharacter(value: string) {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index)
    if (code <= 31 || code === 127) return true
  }
  return false
}

const ENCODED_PATH_SEPARATOR = /%2[fF]|%5[cC]/
const RELATIVE_REDIRECT_BASE = "https://redirect.invalid"
const BLOCKED_REDIRECT_PROTOCOLS = new Set([
  "javascript:",
  "data:",
  "blob:",
  "file:",
  "vbscript:",
])

export function parseMobileCallbackUrls(raw?: string): string[] {
  if (!raw?.trim()) return []
  return raw.split(",").map((part) => {
    const value = part.trim()
    const url = URL.parse(value)
    const blocked =
      !url ||
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      url.protocol === "http:" ||
      url.protocol === "https:" ||
      BLOCKED_REDIRECT_PROTOCOLS.has(url.protocol) ||
      hasControlCharacter(value)
    if (blocked || !url) {
      throw new Error(
        "[Auth] MOBILE_AUTH_CALLBACK_URLS entries must be exact app callback URLs.",
      )
    }
    return url.href
  })
}

function isSafeRelativeRedirect(value: string) {
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    hasControlCharacter(value)
  ) {
    return false
  }
  const pathEnd = value.search(/[?#]/)
  const path = pathEnd === -1 ? value : value.slice(0, pathEnd)
  if (ENCODED_PATH_SEPARATOR.test(path)) return false
  return (
    URL.parse(value, RELATIVE_REDIRECT_BASE)?.origin === RELATIVE_REDIRECT_BASE
  )
}

export function isTrustedAuthRedirect(
  value: string,
  apiOrigin: string,
  origins: string[],
) {
  if (hasControlCharacter(value) || value.includes("\\")) return false
  if (value.startsWith("/")) return isSafeRelativeRedirect(value)
  const url = URL.parse(value)
  if (
    !url ||
    url.username ||
    url.password ||
    BLOCKED_REDIRECT_PROTOCOLS.has(url.protocol)
  )
    return false
  if (url.protocol === "http:" || url.protocol === "https:") {
    return url.origin === apiOrigin || origins.includes(url.origin)
  }
  return origins.includes(url.href)
}

const emptySecurityScopes: string[] = []

export const sessionSecurity: Array<Record<string, string[]>> = [
  { cookieSession: emptySecurityScopes },
  { bearerSession: emptySecurityScopes },
  { accessJWT: emptySecurityScopes },
]
