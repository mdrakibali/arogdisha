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

import { createDatabaseConnection } from "./db"
import { createAuth } from "./lib/auth/auth"
import { bodyLimitMiddleware } from "./middleware/bodyLimit.middleware"
import { corsMiddleware } from "./middleware/cors.middleware"
import { defaultHook } from "./middleware/defaultHook"
import { errorHandler } from "./middleware/errorHandler.middleware"
import { requestLogger } from "./middleware/requestLogger.middleware"
import apiRouter from "./routes"
import { buildHealthPayload } from "./routes/v1/health.routes"
import type { AppContext } from "./types/env"

const app = new OpenAPIHono<AppContext>({ defaultHook })

app.use("*", requestId())
app.use("*", requestLogger)
app.use("*", secureHeaders())
app.use("*", corsMiddleware)
app.use("/api/*", bodyLimitMiddleware)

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

app.all("/api/auth/*", async (c) => {
  const conn = await createDatabaseConnection(c.env)
  try {
    const auth = createAuth(c.env, conn.db)
    return await auth.handler(c.req.raw)
  } finally {
    await conn.close()
  }
})

app.route("/api", apiRouter)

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
  apiReference({
    pageTitle: "Arogdisha API Reference",
    url: "/openapi.json",
  }),
)

export { app }

