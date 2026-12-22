import {
  AdminCatalogSearchQuerySchema,
  AdminMedicalTestItemSchema,
  AdminSpecialtyItemSchema,
} from "@arogdisha/contracts"
import { createRoute, OpenAPIHono } from "@hono/zod-openapi"

import { sessionSecurity } from "../../../lib/auth/auth.config"
import { requirePermission } from "../../../middleware/authorization"
import { defaultHook } from "../../../middleware/defaultHook"
import type { AppContext } from "../../../types/env"
import {
  createErrorResponseSchema,
  createPaginatedApiResponseSchema,
  sendPaginatedResponse,
} from "../../../utils/apiResponse"
import { catchAsyncWithDb } from "../../../utils/catchAsync"
import {
  searchAdminMedicalTests,
  searchAdminSpecialties,
} from "./admin-catalog-search.service"

const router = new OpenAPIHono<AppContext>({ defaultHook })

const errors = {
  400: createErrorResponseSchema("ফিল্টার যাচাই করুন।"),
  401: createErrorResponseSchema("লগইন প্রয়োজন।"),
  403: createErrorResponseSchema("অনুমতি নেই।"),
}

const specialties = createRoute({
  method: "get",
  path: "/specialties/search",
  operationId: "searchAdminSpecialties",
  security: sessionSecurity,
  tags: ["Admin Catalog"],
  summary: "Search and paginate active specialties",
  middleware: [requirePermission("doctor:manage")] as const,
  request: { query: AdminCatalogSearchQuerySchema },
  responses: {
    ...errors,
    200: createPaginatedApiResponseSchema(
      AdminSpecialtyItemSchema,
      "বিশেষজ্ঞতা তালিকা",
    ),
  },
})

const tests = createRoute({
  method: "get",
  path: "/tests/search",
  operationId: "searchAdminMedicalTests",
  security: sessionSecurity,
  tags: ["Admin Catalog"],
  summary: "Search and paginate active medical tests",
  middleware: [requirePermission("test_price:manage")] as const,
  request: { query: AdminCatalogSearchQuerySchema },
  responses: {
    ...errors,
    200: createPaginatedApiResponseSchema(
      AdminMedicalTestItemSchema,
      "পরীক্ষার তালিকা",
    ),
  },
})

router.openapi(
  specialties,
  catchAsyncWithDb<typeof specialties>(async (c) => {
    const result = await searchAdminSpecialties(
      c.get("db")!,
      c.req.valid("query"),
    )
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "বিশেষজ্ঞতা তালিকা",
      ...result,
    })
  }),
)

router.openapi(
  tests,
  catchAsyncWithDb<typeof tests>(async (c) => {
    const result = await searchAdminMedicalTests(
      c.get("db")!,
      c.req.valid("query"),
    )
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "পরীক্ষার তালিকা",
      ...result,
    })
  }),
)

export default router
