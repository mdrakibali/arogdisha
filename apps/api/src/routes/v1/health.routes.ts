import {
  API_SERVICE_NAME,
  API_SERVICE_VERSION,
  HealthResponseSchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"
import { sql } from "drizzle-orm"
import type { Context } from "hono"
import { StatusCodes } from "http-status-codes"

import { createDatabaseConnection } from "../../db"
import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import { createErrorResponseSchema } from "../../utils/apiResponse"

export function buildHealthPayload(c: Context<AppContext>) {
  const environment = c.env?.APP_ENV ?? "development"
  const requestId = c.get("requestId") ?? "unknown"

  return {
    success: true as const,
    status: "ok" as const,
    service: c.env?.APP_NAME ?? API_SERVICE_NAME,
    version: API_SERVICE_VERSION,
    environment,
    requestId,
    timestamp: new Date().toISOString(),
  }
}

export const healthRoute = createRoute({
  method: "get",
  path: "/health",
  operationId: "getV1Health",
  tags: ["System"],
  summary: "API v1 liveness check",
  description: "Lightweight liveness probe without database access.",
  responses: {
    200: {
      description: "Service is alive",
      content: {
        "application/json": {
          schema: HealthResponseSchema,
        },
      },
    },
  },
})

export const readyRoute = createRoute({
  method: "get",
  path: "/ready",
  operationId: "getV1Readiness",
  tags: ["System"],
  summary: "API v1 readiness check",
  description: "Verifies bounded database connectivity with SELECT 1.",
  responses: {
    200: {
      description: "Service and database are ready",
      content: {
        "application/json": {
          schema: z.object({
            success: z.literal(true),
            status: z.literal("ready"),
            database: z.literal("connected"),
            requestId: z.string(),
            timestamp: z.iso.datetime(),
          }),
        },
      },
    },
    503: createErrorResponseSchema("ডাটাবেস সংযোগ প্রস্তুত নয়।"),
  },
})

const healthRouter = new OpenAPIHono<AppContext>({ defaultHook })

healthRouter.openapi(healthRoute, (c) => {
  return c.json(buildHealthPayload(c), StatusCodes.OK)
})

healthRouter.openapi(readyRoute, async (c) => {
  const requestId = c.get("requestId") ?? "unknown"
  try {
    const conn = await createDatabaseConnection(c.env)
    try {
      await conn.db.execute(sql`SELECT 1`)
    } finally {
      await conn.close()
    }

    return c.json(
      {
        success: true as const,
        status: "ready" as const,
        database: "connected" as const,
        requestId,
        timestamp: new Date().toISOString(),
      },
      StatusCodes.OK,
    )
  } catch {
    return c.json(
      {
        error: {
          code: "SERVICE_UNAVAILABLE",
          message: "ডাটাবেস সংযোগ এই মুহূর্তে প্রস্তুত নয়।",
        },
      },
      StatusCodes.SERVICE_UNAVAILABLE,
    )
  }
})

export default healthRouter
