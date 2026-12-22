import { AdminArchiveInputSchema } from "@arogdisha/contracts"
import {
  AdminFacilityMutationSchema,
  AdminAmbulanceMutationSchema,
} from "@arogdisha/contracts"
import {
  AdminAmbulanceInputSchema,
  AdminEmergencyContactInputSchema,
  AdminEmergencyContactItemSchema,
  AdminFacilityInputSchema,
  AdminFacilityListItemSchema,
  AdminFacilityListQuerySchema,
  AdminFacilityUpdateSchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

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
  createAdminAmbulance,
  createAdminEmergencyContact,
} from "./admin-emergency.service"
import {
  archiveAdminFacility,
  createAdminFacility,
  updateAdminFacility,
} from "./admin-facilities.service"
import { listAdminFacilities } from "./admin-facilities-read.service"

import { acceptEmptyArchiveBody } from "./admin-archive-body"

const adminFacilitiesRouter = new OpenAPIHono<AppContext>({ defaultHook })

const listRoute = createRoute({
  method: "get",
  path: "/facilities",
  operationId: "listAdminFacilities",
  security: sessionSecurity,
  tags: ["Admin Facilities"],
  summary: "List healthcare facilities for admin management",
  middleware: [requirePermission("directory:manage")] as const,
  request: {
    query: AdminFacilityListQuerySchema,
  },
  responses: {
    200: createPaginatedApiResponseSchema(
      AdminFacilityListItemSchema,
      "প্রতিষ্ঠান তালিকা",
    ),
  },
})

const createFacilityRoute = createRoute({
  method: "post",
  path: "/facilities",
  operationId: "createAdminFacility",
  security: sessionSecurity,
  tags: ["Admin Facilities"],
  summary: "Create a hospital, clinic, blood bank, or pharmacy",
  middleware: [requirePermission("directory:manage")] as const,
  request: {
    body: {
      content: { "application/json": { schema: AdminFacilityInputSchema } },
    },
  },
  responses: {
    201: createApiResponseSchema(
      AdminFacilityMutationSchema,
      "প্রতিষ্ঠান তৈরি হয়েছে",
    ),
  },
})

const updateFacilityRoute = createRoute({
  method: "patch",
  path: "/facilities/{id}",
  operationId: "updateAdminFacility",
  security: sessionSecurity,
  tags: ["Admin Facilities"],
  summary: "Update a healthcare facility",
  middleware: [requirePermission("directory:manage")] as const,
  request: {
    params: uuidParamSchema,
    body: {
      content: { "application/json": { schema: AdminFacilityUpdateSchema } },
    },
  },
  responses: {
    200: createApiResponseSchema(
      AdminFacilityMutationSchema,
      "প্রতিষ্ঠান হালনাগাদ হয়েছে",
    ),
    404: createErrorResponseSchema("প্রতিষ্ঠান খুঁজে পাওয়া যায়নি।"),
  },
})

const archiveFacilityRoute = createRoute({
  method: "delete",
  path: "/facilities/{id}",
  operationId: "archiveAdminFacility",
  security: sessionSecurity,
  tags: ["Admin Facilities"],
  summary: "Soft-archive a healthcare facility",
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
      z.object({ id: z.string(), archived: z.boolean() }),
      "প্রতিষ্ঠান আর্কাইভ হয়েছে",
    ),
  },
})

const createAmbulanceRoute = createRoute({
  method: "post",
  path: "/ambulances",
  operationId: "createAdminAmbulance",
  security: sessionSecurity,
  tags: ["Admin Ambulances"],
  summary: "Create a new ambulance service",
  middleware: [requirePermission("directory:manage")] as const,
  request: {
    body: {
      content: { "application/json": { schema: AdminAmbulanceInputSchema } },
    },
  },
  responses: {
    201: createApiResponseSchema(
      AdminAmbulanceMutationSchema,
      "অ্যাম্বুলেন্স যুক্ত হয়েছে",
    ),
  },
})

const createEmergencyRoute = createRoute({
  method: "post",
  path: "/emergency",
  operationId: "createAdminEmergencyContact",
  security: sessionSecurity,
  tags: ["Admin Emergency Contacts"],
  summary: "Create a new emergency contact",
  middleware: [requirePermission("directory:manage")] as const,
  request: {
    body: {
      content: {
        "application/json": { schema: AdminEmergencyContactInputSchema },
      },
    },
  },
  responses: {
    201: createApiResponseSchema(
      AdminEmergencyContactItemSchema,
      "জরুরি যোগাযোগ যুক্ত হয়েছে",
    ),
  },
})

adminFacilitiesRouter.openapi(
  listRoute,
  catchAsyncWithDb<typeof listRoute>(async (c) => {
    const res = await listAdminFacilities(c.get("db")!, c.req.valid("query"))
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "প্রতিষ্ঠান তালিকা পাওয়া গেছে।",
      data: res.items,
      meta: res.meta,
    })
  }),
)

adminFacilitiesRouter.openapi(
  createFacilityRoute,
  catchAsyncWithDb<typeof createFacilityRoute>(async (c) => {
    const data = await createAdminFacility(
      c.get("db")!,
      c.get("user")!.id,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 201,
      message: "প্রতিষ্ঠান যুক্ত হয়েছে।",
      data,
    })
  }),
)

adminFacilitiesRouter.openapi(
  updateFacilityRoute,
  catchAsyncWithDb<typeof updateFacilityRoute>(async (c) => {
    const { id } = c.req.valid("param")
    const data = await updateAdminFacility(
      c.get("db")!,
      id,
      c.get("user")!.id,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "প্রতিষ্ঠান হালনাগাদ হয়েছে।",
      data,
    })
  }),
)

adminFacilitiesRouter.openapi(
  archiveFacilityRoute,
  catchAsyncWithDb<typeof archiveFacilityRoute>(async (c) => {
    const { id } = c.req.valid("param")
    const data = await archiveAdminFacility(
      c.get("db")!,
      id,
      c.get("user")!.id,
      c.req.valid("json")?.reason,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "প্রতিষ্ঠান আর্কাইভ হয়েছে।",
      data,
    })
  }),
)

adminFacilitiesRouter.openapi(
  createAmbulanceRoute,
  catchAsyncWithDb<typeof createAmbulanceRoute>(async (c) => {
    const data = await createAdminAmbulance(
      c.get("db")!,
      c.get("user")!.id,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 201,
      message: "অ্যাম্বুলেন্স সেবা যুক্ত হয়েছে।",
      data,
    })
  }),
)

adminFacilitiesRouter.openapi(
  createEmergencyRoute,
  catchAsyncWithDb<typeof createEmergencyRoute>(async (c) => {
    const data = await createAdminEmergencyContact(
      c.get("db")!,
      c.get("user")!.id,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 201,
      message: "জরুরি যোগাযোগ যুক্ত হয়েছে।",
      data,
    })
  }),
)

export default adminFacilitiesRouter
