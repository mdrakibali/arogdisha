import { AdminAuditEventItemSchema } from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { sessionSecurity } from "../../../lib/auth/auth.config"
import { requirePermission } from "../../../middleware/authorization"
import { defaultHook } from "../../../middleware/defaultHook"
import type { AppContext } from "../../../types/env"
import {
  createErrorResponseSchema,
  createPaginatedApiResponseSchema,
} from "../../../utils/apiResponse"
import * as auditController from "./admin-audit.controller"

const AuditEventsQuerySchema = z.object({
  actorUserId: z.string().trim().max(128).optional(),
  action: z.string().trim().max(128).optional(),
  entityType: z.string().trim().max(128).optional(),
  entityId: z.string().trim().max(128).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export const listAuditEventsRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listAdminAuditEvents",
  security: sessionSecurity,
  tags: ["Admin Audit"],
  summary: "List append-only administrative audit events",
  middleware: [requirePermission("audit:read")] as const,
  request: { query: AuditEventsQuerySchema },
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
