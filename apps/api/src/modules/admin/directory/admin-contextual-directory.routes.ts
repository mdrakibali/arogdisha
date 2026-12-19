import {
  AdminArchivedResultSchema,
  AdminFacilityDetailSchema,
  AdminFacilityLookupItemSchema,
  AdminFacilityLookupQuerySchema,
  AdminFacilityServiceUpdateSchema,
  AdminBloodBankServicesSchema,
  AdminBloodBankServicesUpdateSchema,
  AdminEmergencyContactItemSchema,
  AdminEmergencyContactUpdateSchema,
} from "@arogdisha/contracts"
import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi"

import { sessionSecurity } from "../../../lib/auth/auth.config"
import { requirePermission } from "../../../middleware/authorization"
import { defaultHook } from "../../../middleware/defaultHook"
import type { AppContext } from "../../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  sendResponse,
} from "../../../utils/apiResponse"
import { catchAsyncWithDb } from "../../../utils/catchAsync"
import { uuidParamSchema } from "../../../validators/common.validator"
import {
  listBloodBankServices,
  saveBloodBankServices,
} from "./admin-blood-bank-services.service"
import {
  archiveAdminEmergencyContact,
  listAdminEmergencyContacts,
  updateAdminEmergencyContact,
} from "./admin-emergency.service"

import {
  lookupPriceFacilities,
  saveFacilityServices,
} from "./admin-contextual-facility.service"

const router = new OpenAPIHono<AppContext>({ defaultHook })
const access = {
  security: sessionSecurity,
  tags: ["Admin Facilities"],
  middleware: [requirePermission("directory:manage")],
}

const listBloodBankRoute = createRoute({
  ...access,
  method: "get",
  path: "/facilities/{id}/blood-bank-services",
  operationId: "listAdminBloodBankServices",
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(
      AdminBloodBankServicesSchema,
      "রক্তব্যাংকের সেবা",
    ),
    404: createErrorResponseSchema("রক্তব্যাংক খুঁজে পাওয়া যায়নি।"),
  },
})

const saveBloodBankRoute = createRoute({
  ...access,
  method: "patch",
  path: "/facilities/{id}/blood-bank-services",
  operationId: "saveAdminBloodBankServices",
  summary:
    "Replace transfusion services and fees at the supplied facility version",
  request: {
    params: uuidParamSchema,
    body: {
      required: true,
      content: {
        "application/json": { schema: AdminBloodBankServicesUpdateSchema },
      },
    },
  },
  responses: {
    ...listBloodBankRoute.responses,
    400: createErrorResponseSchema("সেবার তথ্য সঠিক নয়।"),
    409: createErrorResponseSchema("রক্তব্যাংকের তথ্য পরিবর্তিত হয়েছে।"),
  },
})

const listEmergencyRoute = createRoute({
  ...access,
  method: "get",
  path: "/emergency",
  operationId: "listAdminEmergencyContacts",
  responses: {
    200: createApiResponseSchema(
      z.array(AdminEmergencyContactItemSchema),
      "জরুরি যোগাযোগ",
    ),
  },
})

const editEmergencyRoute = createRoute({
  ...access,
  method: "patch",
  path: "/emergency/{id}",
  operationId: "updateAdminEmergencyContact",
  request: {
    params: uuidParamSchema,
    body: {
      required: true,
      content: {
        "application/json": { schema: AdminEmergencyContactUpdateSchema },
      },
    },
  },
  responses: {
    200: createApiResponseSchema(
      AdminEmergencyContactItemSchema,
      "জরুরি যোগাযোগ",
    ),
    404: createErrorResponseSchema("জরুরি যোগাযোগ খুঁজে পাওয়া যায়নি।"),
    409: createErrorResponseSchema("যোগাযোগের তথ্য পরিবর্তিত হয়েছে।"),
  },
})

const archiveEmergencyRoute = createRoute({
  ...access,
  method: "delete",
  path: "/emergency/{id}",
  operationId: "archiveAdminEmergencyContact",
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(
      AdminArchivedResultSchema,
      "জরুরি যোগাযোগ আর্কাইভ করা হয়েছে",
    ),
    404: createErrorResponseSchema("জরুরি যোগাযোগ খুঁজে পাওয়া যায়নি।"),
  },
})

router.openapi(
  listBloodBankRoute,
  catchAsyncWithDb<typeof listBloodBankRoute>(async (c) => {
    const data = await listBloodBankServices(
      c.get("db")!,
      c.req.valid("param").id,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "রক্তব্যাংকের সেবা",
      data,
    })
  }),
)
router.openapi(
  saveBloodBankRoute,
  catchAsyncWithDb<typeof saveBloodBankRoute>(async (c) => {
    const data = await saveBloodBankServices(
      c.get("db")!,
      c.req.valid("param").id,
      c.get("user")!.id,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "রক্তব্যাংকের সেবা হালনাগাদ হয়েছে",
      data,
    })
  }),
)
router.openapi(
  listEmergencyRoute,
  catchAsyncWithDb<typeof listEmergencyRoute>(async (c) => {
    const data = await listAdminEmergencyContacts(c.get("db")!)
    return sendResponse(c, { statusCode: 200, message: "জরুরি যোগাযোগ", data })
  }),
)
router.openapi(
  editEmergencyRoute,
  catchAsyncWithDb<typeof editEmergencyRoute>(async (c) => {
    const data = await updateAdminEmergencyContact(
      c.get("db")!,
      c.req.valid("param").id,
      c.get("user")!.id,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "জরুরি যোগাযোগ হালনাগাদ হয়েছে",
      data,
    })
  }),
)
router.openapi(
  archiveEmergencyRoute,
  catchAsyncWithDb<typeof archiveEmergencyRoute>(async (c) => {
    const data = await archiveAdminEmergencyContact(
      c.get("db")!,
      c.req.valid("param").id,
      c.get("user")!.id,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "জরুরি যোগাযোগ আর্কাইভ করা হয়েছে",
      data,
    })
  }),
)

const lookupRoute = createRoute({
  ...access,
  method: "get",
  path: "/lookups/facilities",
  operationId: "lookupAdminPriceFacilities",
  middleware: [requirePermission("test_price:manage")] as const,
  request: { query: AdminFacilityLookupQuerySchema },
  responses: {
    200: createApiResponseSchema(
      z.array(AdminFacilityLookupItemSchema),
      "প্রতিষ্ঠান তালিকা",
    ),
  },
})
const saveServicesRoute = createRoute({
  ...access,
  method: "patch",
  path: "/facilities/{id}/services",
  operationId: "saveAdminFacilityServices",
  request: {
    params: uuidParamSchema,
    body: {
      required: true,
      content: {
        "application/json": { schema: AdminFacilityServiceUpdateSchema },
      },
    },
  },
  responses: {
    200: createApiResponseSchema(AdminFacilityDetailSchema, "প্রতিষ্ঠানের সেবা"),
    404: createErrorResponseSchema("প্রতিষ্ঠান খুঁজে পাওয়া যায়নি।"),
    409: createErrorResponseSchema("প্রতিষ্ঠানের তথ্য পরিবর্তিত হয়েছে।"),
  },
})
router.openapi(
  lookupRoute,
  catchAsyncWithDb<typeof lookupRoute>(async (c) => {
    const data = await lookupPriceFacilities(
      c.get("db")!,
      c.get("user")!,
      c.req.valid("query"),
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "প্রতিষ্ঠান তালিকা",
      data,
    })
  }),
)
router.openapi(
  saveServicesRoute,
  catchAsyncWithDb<typeof saveServicesRoute>(async (c) => {
    const data = await saveFacilityServices(
      c.get("db")!,
      c.req.valid("param").id,
      c.get("user")!.id,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "প্রতিষ্ঠানের সেবা হালনাগাদ হয়েছে",
      data,
    })
  }),
)

export default router
