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
  if (configuredOrigins.includes(origin)) {
    return true
  }

  if (
    appEnv !== "production" &&
    appEnv !== "staging" &&
    DEFAULT_DEV_ORIGINS.includes(origin)
  ) {
    return true
  }

  return false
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
  allowHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
  exposeHeaders: ["X-Request-Id"],
  credentials: true,
})
