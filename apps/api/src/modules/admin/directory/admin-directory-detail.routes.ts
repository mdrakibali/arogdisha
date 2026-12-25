import {
  AdminDoctorDetailSchema,
  AdminFacilityDetailSchema,
  AdminHospitalSectionsSchema,
  AdminHospitalSectionsUpdateSchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute } from "@hono/zod-openapi"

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
import { getAdminDoctor } from "./admin-doctors-read.service"
import { getAdminFacility } from "./admin-facilities-read.service"
import {
  getHospitalSections,
  updateHospitalSections,
} from "./admin-hospital-sections.service"
import { setPrimaryHospital } from "./primary-hospital.service"

const adminDirectoryDetailRouter = new OpenAPIHono<AppContext>({ defaultHook })

const getDoctorRoute = createRoute({
  method: "get",
  path: "/doctors/{id}",
  operationId: "getAdminDoctor",
  security: sessionSecurity,
  tags: ["Admin Doctors"],
  summary:
    "Read one doctor with specialties and chambers (any publication state)",
  middleware: [requirePermission("doctor:manage")] as const,
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(AdminDoctorDetailSchema, "ডাক্তারের বিস্তারিত"),
    404: createErrorResponseSchema("ডাক্তার খুঁজে পাওয়া যায়নি।"),
  },
})

const getFacilityRoute = createRoute({
  method: "get",
  path: "/facilities/{id}",
  operationId: "getAdminFacility",
  security: sessionSecurity,
  tags: ["Admin Facilities"],
  summary:
    "Read one facility with location and services (any publication state)",
  middleware: [requirePermission("directory:manage")] as const,
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(
      AdminFacilityDetailSchema,
      "প্রতিষ্ঠানের বিস্তারিত",
    ),
    404: createErrorResponseSchema("প্রতিষ্ঠান খুঁজে পাওয়া যায়নি।"),
  },
})

adminDirectoryDetailRouter.openapi(
  getDoctorRoute,
  catchAsyncWithDb<typeof getDoctorRoute>(async (c) => {
    const data = await getAdminDoctor(c.get("db")!, c.req.valid("param").id)
    return sendResponse(c, {
      statusCode: 200,
      message: "ডাক্তারের তথ্য পাওয়া গেছে।",
      data,
    })
  }),
)

adminDirectoryDetailRouter.openapi(
  getFacilityRoute,
  catchAsyncWithDb<typeof getFacilityRoute>(async (c) => {
    const data = await getAdminFacility(c.get("db")!, c.req.valid("param").id)
    return sendResponse(c, {
      statusCode: 200,
      message: "প্রতিষ্ঠানের তথ্য পাওয়া গেছে।",
      data,
    })
  }),
)

const hospitalSectionsRoute = {
  path: "/facilities/{id}/hospital-sections" as const,
  security: sessionSecurity,
  tags: ["Admin Facilities"],
  middleware: [requirePermission("directory:manage")],
  responses: {
    200: createApiResponseSchema(
      AdminHospitalSectionsSchema,
      "হাসপাতালের বিভাগ ও সেবা",
    ),
    404: createErrorResponseSchema("হাসপাতাল খুঁজে পাওয়া যায়নি।"),
  },
}

const readHospitalRoute = createRoute({
  ...hospitalSectionsRoute,
  method: "get",
  operationId: "getAdminHospitalSections",
  request: { params: uuidParamSchema },
})

const updateHospitalRoute = createRoute({
  ...hospitalSectionsRoute,
  method: "patch",
  operationId: "updateAdminHospitalSections",
  summary:
    "Replace supplied hospital editor sections at the supplied facility version",
  request: {
    params: uuidParamSchema,
    body: {
      required: true,
      content: {
        "application/json": { schema: AdminHospitalSectionsUpdateSchema },
      },
    },
  },
  responses: {
    ...hospitalSectionsRoute.responses,
    400: createErrorResponseSchema("হাসপাতালের প্রস্তাবিত তথ্য সঠিক নয়।"),
    409: createErrorResponseSchema("হাসপাতালের তথ্য ইতিমধ্যে পরিবর্তিত হয়েছে।"),
  },
})

adminDirectoryDetailRouter.openapi(
  readHospitalRoute,
  catchAsyncWithDb<typeof readHospitalRoute>(async (c) => {
    const data = await getHospitalSections(
      c.get("db")!,
      c.req.valid("param").id,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "হাসপাতালের বিভাগ ও সেবা",
      data,
    })
  }),
)

adminDirectoryDetailRouter.openapi(
  updateHospitalRoute,
  catchAsyncWithDb<typeof updateHospitalRoute>(async (c) => {
    const data = await updateHospitalSections(
      c.get("db")!,
      c.req.valid("param").id,
      c.get("user")!.id,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "হাসপাতালের বিভাগ ও সেবা হালনাগাদ হয়েছে।",
      data,
    })
  }),
)

const primaryHospitalRoute = createRoute({
  method: "post",
  path: "/facilities/{id}/primary",
  operationId: "setAdminPrimaryHospital",
  security: sessionSecurity,
  tags: ["Admin Facilities"],
  summary: "Make this published hospital the primary hospital",
  middleware: [requirePermission("directory:manage")] as const,
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(
      AdminFacilityDetailSchema,
      "প্রধান হাসপাতাল নির্বাচিত হয়েছে।",
    ),
    404: createErrorResponseSchema("হাসপাতাল খুঁজে পাওয়া যায়নি।"),
    409: createErrorResponseSchema("হাসপাতালটি প্রকাশিত নয়।"),
  },
})

adminDirectoryDetailRouter.openapi(
  primaryHospitalRoute,
  catchAsyncWithDb<typeof primaryHospitalRoute>(async (c) => {
    const data = await setPrimaryHospital(
      c.get("db")!,
      c.req.valid("param").id,
      c.get("user")!.id,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "প্রধান হাসপাতাল নির্বাচিত হয়েছে।",
      data,
    })
  }),
)

export default adminDirectoryDetailRouter
