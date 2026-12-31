import {
  API_SERVICE_NAME,
  API_SERVICE_VERSION,
  HealthResponseSchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute } from "@hono/zod-openapi"
import { apiReference } from "@scalar/hono-api-reference"
import { requestId } from "hono/request-id"
import { secureHeaders } from "hono/secure-headers"
import { StatusCodes } from "http-status-codes"

import { handleAuth } from "./lib/auth/auth-handler"
import { validateRuntimeConfig } from "./config/env.config"
import { validateApiRequest } from "./middleware/api-request"
import { bodyLimitMiddleware } from "./middleware/bodyLimit.middleware"
import { corsMiddleware } from "./middleware/cors.middleware"
import { defaultHook } from "./middleware/defaultHook"
import { errorHandler } from "./middleware/errorHandler.middleware"
import { requestLogger } from "./middleware/requestLogger.middleware"
import apiRouter from "./routes"
import { buildHealthPayload } from "./routes/v1/health.routes"
import type { AppContext } from "./types/env"

const app = new OpenAPIHono<AppContext>({ defaultHook })

app.use("*", requestId({ headerName: "" }))
app.use("*", async (c, next) => {
  c.header("X-Request-Id", c.get("requestId"))
  await next()
})
app.use("*", requestLogger)
app.use("*", async (c, next) => {
  await next()
  // Locally the apps run on other ports, where the stricter default keeps
  // uploaded photos out of their pages. Live they share one origin.
  if (c.env?.APP_ENV !== "production")
    c.header("Cross-Origin-Resource-Policy", "cross-origin")
})
app.use(
  "*",
  secureHeaders({
    strictTransportSecurity: false,
    referrerPolicy: "no-referrer",
    permissionsPolicy: { camera: [], microphone: [], geolocation: [] },
  }),
)
app.use("*", async (c, next) => {
  if (
    c.env?.APP_ENV === "production" &&
    new URL(c.req.url).protocol === "https:"
  )
    c.header("Strict-Transport-Security", "max-age=31536000")
  if (c.req.path.startsWith("/api/")) c.header("Cache-Control", "no-store")
  await next()
})
app.use("*", corsMiddleware)
app.use("*", async (c, next) => {
  validateRuntimeConfig(c.env)
  await next()
})
app.use("/api/*", bodyLimitMiddleware)
app.use("/api/*", validateApiRequest)

app.onError(errorHandler)

app.notFound((c) => {
  return c.json(
    {
      error: {
        code: "NOT_FOUND",
        message: "অনুরোধকৃত রুটটি পাওয়া যায়নি।",
      },
    },
    StatusCodes.NOT_FOUND,
  )
})

const rootHealthRoute = createRoute({
  method: "get",
  path: "/health",
  operationId: "getRootHealth",
  tags: ["System"],
  summary: "Root health check",
  description: "Returns service status for edge health probes.",
  responses: {
    200: {
      description: "Service is healthy",
      content: {
        "application/json": {
          schema: HealthResponseSchema,
        },
      },
    },
  },
})

app.openapi(rootHealthRoute, (c) => {
  return c.json(buildHealthPayload(c), StatusCodes.OK)
})

app.use("/api/auth/*", async (c, next) => {
  await next()
  c.header("X-Robots-Tag", "noindex, nofollow")
})
app.all("/api/auth/*", handleAuth)

app.route("/api", apiRouter)

app.openAPIRegistry.registerComponent("securitySchemes", "cookieSession", {
  type: "apiKey",
  in: "cookie",
  name: "__Secure-better-auth.session_token",
  description:
    "Host-only Better Auth session. Local HTTP uses better-auth.session_token.",
})
app.openAPIRegistry.registerComponent("securitySchemes", "bearerSession", {
  type: "http",
  scheme: "bearer",
  bearerFormat: "Signed Better Auth session",
})
app.openAPIRegistry.registerComponent("securitySchemes", "accessJWT", {
  type: "http",
  scheme: "bearer",
  bearerFormat: "JWT",
})

app.doc("/openapi.json", {
  openapi: "3.1.0",
  info: {
    title: "Arogdisha API",
    version: API_SERVICE_VERSION,
    description: `${API_SERVICE_NAME} — Thakurgaon Healthcare Directory & Civic Transparency API`,
  },
})

app.get(
  "/reference",
  apiReference((c) => {
    const nonce = crypto.randomUUID()
    c.header("Cache-Control", "no-store")
    c.header(
      "Content-Security-Policy",
      `default-src 'none'; script-src 'nonce-${nonce}' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'`,
    )
    return {
      nonce,
      pageTitle: "Arogdisha API Reference",
      sources: [
        { title: "Application API", url: "/openapi.json" },
        {
          title: "Better Auth protocol",
          url: "/api/auth/open-api/generate-schema",
        },
      ],
    }
  }),
)

export { app }
