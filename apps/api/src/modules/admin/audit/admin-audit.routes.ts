import {
  AdminAuditEventItemSchema,
  AdminAuditEventsQuerySchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute } from "@hono/zod-openapi"

import { sessionSecurity } from "../../../lib/auth/auth.config"
import { requirePermission } from "../../../middleware/authorization"
import { defaultHook } from "../../../middleware/defaultHook"
import type { AppContext } from "../../../types/env"
import {
  createErrorResponseSchema,
  createPaginatedApiResponseSchema,
} from "../../../utils/apiResponse"
import * as auditController from "./admin-audit.controller"

export const listAuditEventsRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listAdminAuditEvents",
  security: sessionSecurity,
  tags: ["Admin Audit"],
  summary: "List append-only administrative audit events",
  middleware: [requirePermission("audit:read")] as const,
  request: { query: AdminAuditEventsQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(
      AdminAuditEventItemSchema,
      "অডিট লগ তালিকা",
    ),
    401: createErrorResponseSchema("লগইন প্রয়োজন।"),
    403: createErrorResponseSchema("অনুমতি নেই।"),
  },
})

const adminAuditRouter = new OpenAPIHono<AppContext>({ defaultHook })

adminAuditRouter.openapi(listAuditEventsRoute, auditController.getAuditEvents)

export default adminAuditRouter
