import { AdminArchiveInputSchema } from "@arogdisha/contracts"
import {
  AdminAmbulanceItemSchema,
  AdminAmbulanceListQuerySchema,
  AdminAmbulanceUpdateSchema,
  AdminArchiveResultSchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute } from "@hono/zod-openapi"

import { sessionSecurity } from "../../../lib/auth/auth.config"
import { requirePermission } from "../../../middleware/authorization"
import { defaultHook } from "../../../middleware/defaultHook"
import type { AppContext } from "../../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  createPaginatedApiResponseSchema,
  sendPaginatedResponse,
  sendResponse,
} from "../../../utils/apiResponse"
import { catchAsyncWithDb } from "../../../utils/catchAsync"
import { uuidParamSchema } from "../../../validators/common.validator"
import {
  archiveAdminAmbulance,
  getAdminAmbulance,
  listAdminAmbulances,
  updateAdminAmbulance,
} from "./admin-ambulances.service"

import { acceptEmptyArchiveBody } from "./admin-archive-body"

const adminAmbulancesRouter = new OpenAPIHono<AppContext>({ defaultHook })
const notFound = createErrorResponseSchema("অ্যাম্বুলেন্স সেবা খুঁজে পাওয়া যায়নি।")

const listRoute = createRoute({
  method: "get",
  path: "/ambulances",
  operationId: "listAdminAmbulances",
  security: sessionSecurity,
  tags: ["Admin Ambulances"],
  summary: "List ambulance services for administrative management",
  middleware: [requirePermission("directory:manage")] as const,
  request: { query: AdminAmbulanceListQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(
      AdminAmbulanceItemSchema,
      "অ্যাম্বুলেন্স তালিকা",
    ),
  },
})

const getRoute = createRoute({
  method: "get",
  path: "/ambulances/{id}",
  operationId: "getAdminAmbulance",
  security: sessionSecurity,
  tags: ["Admin Ambulances"],
  summary: "Read one ambulance service (any publication state)",
  middleware: [requirePermission("directory:manage")] as const,
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(AdminAmbulanceItemSchema, "অ্যাম্বুলেন্স"),
    404: notFound,
  },
})

const updateRoute = createRoute({
  method: "patch",
  path: "/ambulances/{id}",
  operationId: "updateAdminAmbulance",
  security: sessionSecurity,
  tags: ["Admin Ambulances"],
  summary: "Update an ambulance service",
  middleware: [requirePermission("directory:manage")] as const,
  request: {
    params: uuidParamSchema,
    body: {
      content: { "application/json": { schema: AdminAmbulanceUpdateSchema } },
    },
  },
  responses: {
    200: createApiResponseSchema(
      AdminAmbulanceItemSchema,
      "অ্যাম্বুলেন্স হালনাগাদ হয়েছে",
    ),
    404: notFound,
  },
})

const archiveRoute = createRoute({
  method: "delete",
  path: "/ambulances/{id}",
  operationId: "archiveAdminAmbulance",
  security: sessionSecurity,
  tags: ["Admin Ambulances"],
  summary: "Soft-archive an ambulance service",
  middleware: [
    requirePermission("directory:manage"),
    acceptEmptyArchiveBody,
  ] as const,
  request: {
    params: uuidParamSchema,
    body: {
      required: false,
      content: { "application/json": { schema: AdminArchiveInputSchema } },
    },
  },
  responses: {
    200: createApiResponseSchema(
      AdminArchiveResultSchema,
      "অ্যাম্বুলেন্স আর্কাইভ হয়েছে",
    ),
    404: notFound,
  },
})

adminAmbulancesRouter.openapi(
  listRoute,
  catchAsyncWithDb<typeof listRoute>(async (c) => {
    const res = await listAdminAmbulances(c.get("db")!, c.req.valid("query"))
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "অ্যাম্বুলেন্স তালিকা পাওয়া গেছে।",
      data: res.items,
      meta: res.meta,
    })
  }),
)

adminAmbulancesRouter.openapi(
  getRoute,
  catchAsyncWithDb<typeof getRoute>(async (c) => {
    const data = await getAdminAmbulance(c.get("db")!, c.req.valid("param").id)
    return sendResponse(c, {
      statusCode: 200,
      message: "অ্যাম্বুলেন্স সেবার তথ্য পাওয়া গেছে।",
      data,
    })
  }),
)

adminAmbulancesRouter.openapi(
  updateRoute,
  catchAsyncWithDb<typeof updateRoute>(async (c) => {
    const data = await updateAdminAmbulance(
      c.get("db")!,
      c.req.valid("param").id,
      c.get("user")!.id,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "অ্যাম্বুলেন্স সেবা হালনাগাদ হয়েছে।",
      data,
    })
  }),
)

adminAmbulancesRouter.openapi(
  archiveRoute,
  catchAsyncWithDb<typeof archiveRoute>(async (c) => {
    const data = await archiveAdminAmbulance(
      c.get("db")!,
      c.req.valid("param").id,
      c.get("user")!.id,
      c.req.valid("json")?.reason,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "অ্যাম্বুলেন্স সেবা আর্কাইভ হয়েছে।",
      data,
    })
  }),
)

export default adminAmbulancesRouter
