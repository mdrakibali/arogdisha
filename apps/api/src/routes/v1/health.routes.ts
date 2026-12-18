import {
  API_SERVICE_NAME,
  API_SERVICE_VERSION,
  HealthResponseSchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute } from "@hono/zod-openapi"
import type { Context } from "hono"
import { StatusCodes } from "http-status-codes"

import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"

export function buildHealthPayload(c: Context<AppContext>) {
  const environment = c.env?.APP_ENV ?? "development"
  const requestId = c.get("requestId") ?? "unknown"

  return {
    success: true as const,
    status: "ok" as const,
    service: API_SERVICE_NAME,
    version: API_SERVICE_VERSION,
    environment,
    requestId,
    timestamp: new Date().toISOString(),
  }
}

export const healthRoute = createRoute({
  method: "get",
  path: "/health",
  tags: ["System"],
  summary: "API v1 health check",
  description: "Returns service status, environment, and request correlation ID.",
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

const healthRouter = new OpenAPIHono<AppContext>({ defaultHook })

healthRouter.openapi(healthRoute, (c) => {
  return c.json(buildHealthPayload(c), StatusCodes.OK)
})

export default healthRouter

