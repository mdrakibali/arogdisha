import { cors } from "hono/cors"

const DEFAULT_DEV_ORIGINS = [
  "http://127.0.0.1:3000",
  "http://localhost:3000",
  "http://127.0.0.1:3001",
  "http://localhost:3001",
]

export function parseAllowedOrigins(rawOrigins?: string): string[] {
  if (!rawOrigins) {
    return []
  }
  return rawOrigins
    .split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0)
}

export function isOriginAllowed(
  origin: string,
  appEnv: string | undefined,
  configuredOrigins: string[],
): boolean {
  const local =
    appEnv === undefined || appEnv === "development" || appEnv === "test"
  const url = URL.parse(origin)
  if (!url || url.origin !== origin) return false
  if (url.protocol !== "https:" && (!local || url.protocol !== "http:"))
    return false

  return (
    configuredOrigins.includes(origin) ||
    (local && DEFAULT_DEV_ORIGINS.includes(origin))
  )
}

export const corsMiddleware = cors({
  origin: (origin, c) => {
    if (!origin) {
      return null
    }
    const configured = parseAllowedOrigins(c.env?.CORS_ALLOWED_ORIGINS)
    return isOriginAllowed(origin, c.env?.APP_ENV, configured) ? origin : null
  },
  allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowHeaders: [
    "Content-Type",
    "Authorization",
    "X-Request-Id",
    "X-Turnstile-Token",
  ],
  exposeHeaders: ["X-Request-Id", "Retry-After"],
  credentials: true,
})
