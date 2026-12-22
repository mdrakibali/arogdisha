import {
  AdminSourceInputSchema,
  AdminSourceItemSchema,
  AdminVerificationInputSchema,
  AdminVerificationHistoryItemSchema,
  AdminVerificationQueueItemSchema,
  AdminVerificationQueueQuerySchema,
  AdminVerificationResultSchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { sessionSecurity } from "../../../lib/auth/auth.config"
import { requirePermission } from "../../../middleware/authorization"
import { defaultHook } from "../../../middleware/defaultHook"
import type { AppContext } from "../../../types/env"
import {
  createApiResponseSchema,
  createPaginatedApiResponseSchema,
  sendPaginatedResponse,
  sendResponse,
} from "../../../utils/apiResponse"
import { catchAsyncWithDb } from "../../../utils/catchAsync"
import {
  createInformationSource,
  executeVerificationDecision,
  listInformationSources,
} from "./admin-verification.service"
import {
  listVerificationHistory,
  listVerificationQueue,
} from "./verification-queue.service"

const adminVerificationRouter = new OpenAPIHono<AppContext>({ defaultHook })

const listSourcesRoute = createRoute({
  method: "get",
  path: "/sources",
  operationId: "listAdminInformationSources",
  security: sessionSecurity,
  tags: ["Admin Verification"],
  summary: "List information sources",
  middleware: [requirePermission("verification:execute")] as const,
  responses: {
    200: createApiResponseSchema(
      z.array(AdminSourceItemSchema),
      "তথ্যসূত্র তালিকা",
    ),
  },
})

const createSourceRoute = createRoute({
  method: "post",
  path: "/sources",
  operationId: "createAdminInformationSource",
  security: sessionSecurity,
  tags: ["Admin Verification"],
  summary: "Create a data provenance source",
  middleware: [requirePermission("verification:execute")] as const,
  request: {
    body: {
      content: { "application/json": { schema: AdminSourceInputSchema } },
    },
  },
  responses: {
    201: createApiResponseSchema(AdminSourceItemSchema, "তথ্যসূত্র তৈরি হয়েছে"),
  },
})

const verifyRecordRoute = createRoute({
  method: "post",
  path: "/verification",
  operationId: "executeAdminVerification",
  security: sessionSecurity,
  tags: ["Admin Verification"],
  summary:
    "Verify or flag a doctor, facility, ambulance, test price, or contact",
  middleware: [requirePermission("verification:execute")] as const,
  request: {
    body: {
      content: { "application/json": { schema: AdminVerificationInputSchema } },
    },
  },
  responses: {
    200: createApiResponseSchema(
      AdminVerificationResultSchema,
      "যাচাইকরণ সম্পন্ন হয়েছে",
    ),
  },
})

adminVerificationRouter.openapi(
  listSourcesRoute,
  catchAsyncWithDb<typeof listSourcesRoute>(async (c) => {
    const data = await listInformationSources(c.get("db")!, c.get("user")!)
    return sendResponse(c, {
      statusCode: 200,
      message: "তথ্যসূত্র তালিকা পাওয়া গেছে।",
      data,
    })
  }),
)

adminVerificationRouter.openapi(
  createSourceRoute,
  catchAsyncWithDb<typeof createSourceRoute>(async (c) => {
    const data = await createInformationSource(
      c.get("db")!,
      c.get("user")!,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 201,
      message: "তথ্যসূত্র যুক্ত হয়েছে।",
      data,
    })
  }),
)

adminVerificationRouter.openapi(
  verifyRecordRoute,
  catchAsyncWithDb<typeof verifyRecordRoute>(async (c) => {
    const data = await executeVerificationDecision(
      c.get("db")!,
      c.get("user")!,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "যাচাইকরণ সিদ্ধান্ত সংরক্ষিত হয়েছে।",
      data,
    })
  }),
)

const queueRoute = createRoute({
  method: "get",
  path: "/verification",
  operationId: "listAdminVerificationQueue",
  security: sessionSecurity,
  tags: ["Admin Verification"],
  summary: "List records in the caller's verification scope",
  middleware: [requirePermission("verification:execute")] as const,
  request: { query: AdminVerificationQueueQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(
      AdminVerificationQueueItemSchema,
      "যাচাইয়ের তালিকা",
    ),
  },
})

adminVerificationRouter.openapi(
  queueRoute,
  catchAsyncWithDb<typeof queueRoute>(async (c) => {
    const { items, meta } = await listVerificationQueue(
      c.get("db")!,
      c.get("user")!,
      c.req.valid("query"),
    )
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "যাচাইয়ের তালিকা",
      data: items,
      meta,
    })
  }),
)

const verificationHistoryRoute = createRoute({
  method: "get",
  path: "/verification/{entityType}/{id}/history",
  operationId: "listAdminVerificationHistory",
  security: sessionSecurity,
  tags: ["Admin Verification"],
  middleware: [requirePermission("verification:execute")] as const,
  request: {
    params: z.object({
      entityType: AdminVerificationInputSchema.shape.entityType,
      id: z.uuid(),
    }),
  },
  responses: {
    200: createApiResponseSchema(
      z.array(AdminVerificationHistoryItemSchema),
      "যাচাইয়ের ইতিহাস",
    ),
  },
})
adminVerificationRouter.openapi(
  verificationHistoryRoute,
  catchAsyncWithDb<typeof verificationHistoryRoute>(async (c) => {
    const { entityType, id } = c.req.valid("param")
    const data = await listVerificationHistory(
      c.get("db")!,
      c.get("user")!,
      entityType,
      id,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "যাচাইয়ের ইতিহাস",
      data,
    })
  }),
)

export default adminVerificationRouter
