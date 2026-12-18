import { AdminAuditEventItemSchema } from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { requirePermission } from "../../../middleware/authorization"
import { defaultHook } from "../../../middleware/defaultHook"
import type { AppContext } from "../../../types/env"
import {
  createErrorResponseSchema,
  createPaginatedApiResponseSchema,
} from "../../../utils/apiResponse"
import * as auditController from "./admin-audit.controller"

const AuditEventsQuerySchema = z.object({
  actorUserId: z.string().trim().optional(),
  action: z.string().trim().optional(),
  entityType: z.string().trim().optional(),
  entityId: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

export const listAuditEventsRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listAdminAuditEvents",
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
