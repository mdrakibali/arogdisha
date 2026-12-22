import { AdminArchiveInputSchema } from "@arogdisha/contracts"
import { AdminArchivedResultSchema } from "@arogdisha/contracts"
import {
  AdminMedicalTestItemSchema,
  AdminMedicalTestUpdateSchema,
  AdminSpecialtyItemSchema,
  AdminSpecialtyUpdateSchema,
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
import {
  getAdminMedicalTest,
  archiveAdminCatalogItem,
  getAdminSpecialty,
  updateAdminMedicalTest,
  updateAdminSpecialty,
} from "./admin-catalog.service"

import { acceptEmptyArchiveBody } from "./admin-archive-body"

const adminCatalogRouter = new OpenAPIHono<AppContext>({ defaultHook })

const getSpecialtyRoute = createRoute({
  method: "get",
  path: "/specialties/{id}",
  operationId: "getAdminSpecialty",
  security: sessionSecurity,
  tags: ["Admin Doctors"],
  summary: "Read one specialty",
  middleware: [requirePermission("doctor:manage")] as const,
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(AdminSpecialtyItemSchema, "বিশেষজ্ঞতা"),
    404: createErrorResponseSchema("বিশেষজ্ঞতা খুঁজে পাওয়া যায়নি।"),
  },
})

const updateSpecialtyRoute = createRoute({
  method: "patch",
  path: "/specialties/{id}",
  operationId: "updateAdminSpecialty",
  security: sessionSecurity,
  tags: ["Admin Doctors"],
  summary: "Update a specialty (slug is immutable)",
  middleware: [requirePermission("doctor:manage")] as const,
  request: {
    params: uuidParamSchema,
    body: {
      content: { "application/json": { schema: AdminSpecialtyUpdateSchema } },
    },
  },
  responses: {
    200: createApiResponseSchema(
      AdminSpecialtyItemSchema,
      "বিশেষজ্ঞতা হালনাগাদ হয়েছে",
    ),
    404: createErrorResponseSchema("বিশেষজ্ঞতা খুঁজে পাওয়া যায়নি।"),
  },
})

const getTestRoute = createRoute({
  method: "get",
  path: "/tests/{id}",
  operationId: "getAdminMedicalTest",
  security: sessionSecurity,
  tags: ["Admin Diagnostic Tests"],
  summary: "Read one diagnostic test catalog item",
  middleware: [requirePermission("test_price:manage")] as const,
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(AdminMedicalTestItemSchema, "টেস্ট"),
    404: createErrorResponseSchema("পরীক্ষা খুঁজে পাওয়া যায়নি।"),
  },
})

const updateTestRoute = createRoute({
  method: "patch",
  path: "/tests/{id}",
  operationId: "updateAdminMedicalTest",
  security: sessionSecurity,
  tags: ["Admin Diagnostic Tests"],
  summary: "Update a diagnostic test catalog item (slug is immutable)",
  middleware: [requirePermission("test_price:manage")] as const,
  request: {
    params: uuidParamSchema,
    body: {
      content: {
        "application/json": { schema: AdminMedicalTestUpdateSchema },
      },
    },
  },
  responses: {
    200: createApiResponseSchema(
      AdminMedicalTestItemSchema,
      "টেস্ট হালনাগাদ হয়েছে",
    ),
    404: createErrorResponseSchema("পরীক্ষা খুঁজে পাওয়া যায়নি।"),
  },
})

adminCatalogRouter.openapi(
  getSpecialtyRoute,
  catchAsyncWithDb<typeof getSpecialtyRoute>(async (c) => {
    const data = await getAdminSpecialty(c.get("db")!, c.req.valid("param").id)
    return sendResponse(c, {
      statusCode: 200,
      message: "বিশেষজ্ঞতার তথ্য পাওয়া গেছে।",
      data,
    })
  }),
)

adminCatalogRouter.openapi(
  updateSpecialtyRoute,
  catchAsyncWithDb<typeof updateSpecialtyRoute>(async (c) => {
    const data = await updateAdminSpecialty(
      c.get("db")!,
      c.req.valid("param").id,
      c.get("user")!.id,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "বিশেষজ্ঞতা হালনাগাদ হয়েছে।",
      data,
    })
  }),
)

adminCatalogRouter.openapi(
  getTestRoute,
  catchAsyncWithDb<typeof getTestRoute>(async (c) => {
    const data = await getAdminMedicalTest(
      c.get("db")!,
      c.req.valid("param").id,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "পরীক্ষার তথ্য পাওয়া গেছে।",
      data,
    })
  }),
)

adminCatalogRouter.openapi(
  updateTestRoute,
  catchAsyncWithDb<typeof updateTestRoute>(async (c) => {
    const data = await updateAdminMedicalTest(
      c.get("db")!,
      c.req.valid("param").id,
      c.get("user")!,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "পরীক্ষা হালনাগাদ হয়েছে।",
      data,
    })
  }),
)

const archiveSpecialtyRoute = createRoute({
  method: "delete",
  path: "/specialties/{id}",
  operationId: "archiveAdminSpecialty",
  security: sessionSecurity,
  tags: ["Admin Catalog"],
  middleware: [
    requirePermission("doctor:manage"),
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
      AdminArchivedResultSchema,
      "ক্যাটালগ রেকর্ড আর্কাইভ হয়েছে।",
    ),
    404: createErrorResponseSchema("রেকর্ড খুঁজে পাওয়া যায়নি।"),
    409: createErrorResponseSchema("সক্রিয় মূল্য রেকর্ড আছে।"),
  },
})
adminCatalogRouter.openapi(
  archiveSpecialtyRoute,
  catchAsyncWithDb<typeof archiveSpecialtyRoute>(async (c) => {
    const data = await archiveAdminCatalogItem(
      c.get("db")!,
      c.get("user")!,
      "specialty",
      c.req.valid("param").id,
      c.req.valid("json")?.reason,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "ক্যাটালগ রেকর্ড আর্কাইভ হয়েছে।",
      data,
    })
  }),
)

const archiveMedicalTestRoute = createRoute({
  method: "delete",
  path: "/tests/{id}",
  operationId: "archiveAdminMedicalTest",
  security: sessionSecurity,
  tags: ["Admin Catalog"],
  middleware: [
    requirePermission("test_price:manage"),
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
      AdminArchivedResultSchema,
      "ক্যাটালগ রেকর্ড আর্কাইভ হয়েছে।",
    ),
    404: createErrorResponseSchema("রেকর্ড খুঁজে পাওয়া যায়নি।"),
    409: createErrorResponseSchema("সক্রিয় মূল্য রেকর্ড আছে।"),
  },
})
adminCatalogRouter.openapi(
  archiveMedicalTestRoute,
  catchAsyncWithDb<typeof archiveMedicalTestRoute>(async (c) => {
    const data = await archiveAdminCatalogItem(
      c.get("db")!,
      c.get("user")!,
      "medical_test",
      c.req.valid("param").id,
      c.req.valid("json")?.reason,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "ক্যাটালগ রেকর্ড আর্কাইভ হয়েছে।",
      data,
    })
  }),
)

export default adminCatalogRouter
