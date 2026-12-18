import { AdminDashboardSummarySchema } from "@arogdisha/contracts"
import { OpenAPIHono, createRoute } from "@hono/zod-openapi"

import { sessionSecurity } from "../../../lib/auth/auth.config"
import { requireRole } from "../../../middleware/authorization"
import { defaultHook } from "../../../middleware/defaultHook"
import type { AppContext } from "../../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
} from "../../../utils/apiResponse"
import * as dashboardController from "./admin-dashboard.controller"

export const getAdminDashboardRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "getAdminDashboard",
  security: sessionSecurity,
  tags: ["Admin Dashboard"],
  summary: "Get database-derived admin overview counts and recent audit events",
  middleware: [requireRole("VERIFIER", "MODERATOR", "ADMIN")] as const,
  responses: {
    200: createApiResponseSchema(
      AdminDashboardSummarySchema,
      "ড্যাশবোর্ড সারসংক্ষেপ",
    ),
    401: createErrorResponseSchema("লগইন প্রয়োজন।"),
    403: createErrorResponseSchema("অনুমতি নেই।"),
  },
})

const adminDashboardRouter = new OpenAPIHono<AppContext>({ defaultHook })

adminDashboardRouter.openapi(
  getAdminDashboardRoute,
  dashboardController.getDashboard,
)

export default adminDashboardRouter
