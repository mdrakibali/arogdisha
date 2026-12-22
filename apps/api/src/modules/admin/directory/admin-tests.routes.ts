import { AdminArchiveInputSchema } from "@arogdisha/contracts"
import {
  PaginationQuerySchema,
  AdminArchivedResultSchema,
  VerificationStatusSchema,
} from "@arogdisha/contracts"
import {
  AdminMedicalTestItemSchema,
  AdminTestPriceHistoryItemSchema,
} from "@arogdisha/contracts"
import {
  AdminMedicalTestInputSchema,
  AdminTestPriceUpsertSchema,
  ThakurgaonUpazilaSlugSchema,
} from "@arogdisha/contracts"
import {
  AdminTestPriceItemSchema,
  AdminTestPriceRecordSchema,
} from "@arogdisha/contracts/validators/admin-directory"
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
  getAdminTestPrice,
  listAdminTestPrices,
  toAdminTestPriceRecord,
} from "./admin-test-prices.repository"
import {
  createAdminMedicalTest,
  archiveAdminTestPrice,
  listAdminMedicalTests,
  listAdminTestPriceHistory,
  upsertAdminTestPrice,
} from "./admin-tests.service"

import { acceptEmptyArchiveBody } from "./admin-archive-body"

const adminTestsRouter = new OpenAPIHono<AppContext>({ defaultHook })

const listTestsRoute = createRoute({
  method: "get",
  path: "/tests",
  operationId: "listAdminMedicalTests",
  security: sessionSecurity,
  tags: ["Admin Diagnostic Tests"],
  summary: "List diagnostic tests catalog for admin",
  middleware: [requirePermission("test_price:manage")] as const,
  responses: {
    200: createApiResponseSchema(
      z.array(AdminMedicalTestItemSchema),
      "টেস্ট ক্যাটালগ",
    ),
  },
})

const createTestRoute = createRoute({
  method: "post",
  path: "/tests",
  operationId: "createAdminMedicalTest",
  security: sessionSecurity,
  tags: ["Admin Diagnostic Tests"],
  summary: "Create a new diagnostic test catalog item",
  middleware: [requirePermission("test_price:manage")] as const,
  request: {
    body: {
      content: { "application/json": { schema: AdminMedicalTestInputSchema } },
    },
  },
  responses: {
    201: createApiResponseSchema(AdminMedicalTestItemSchema, "টেস্ট তৈরি হয়েছে"),
  },
})

const listPricesRoute = createRoute({
  method: "get",
  path: "/test-prices",
  operationId: "listAdminTestPrices",
  security: sessionSecurity,
  tags: ["Admin Prices"],
  summary: "List facility-specific diagnostic prices with current versions",
  middleware: [requirePermission("test_price:manage")] as const,
  request: {
    query: PaginationQuerySchema.extend({
      verificationStatus: VerificationStatusSchema.optional(),
      testId: z.uuid().optional(),
      facilityId: z.uuid().optional(),
      upazila: ThakurgaonUpazilaSlugSchema.optional(),
      q: z.string().trim().min(1).max(100).optional(),
    }),
  },
  responses: {
    200: createPaginatedApiResponseSchema(AdminTestPriceItemSchema),
  },
})

const priceDetailRoute = createRoute({
  method: "get",
  path: "/test-prices/{id}",
  operationId: "getAdminTestPrice",
  security: sessionSecurity,
  tags: ["Admin Prices"],
  summary:
    "Get the current test price, provenance, and version within the caller's scope",
  middleware: [requirePermission("test_price:manage")] as const,
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(AdminTestPriceItemSchema),
    404: createErrorResponseSchema("পরীক্ষার মূল্য রেকর্ডটি খুঁজে পাওয়া যায়নি।"),
  },
})

const upsertPriceRoute = createRoute({
  method: "post",
  path: "/test-prices",
  operationId: "upsertAdminTestPrice",
  security: sessionSecurity,
  tags: ["Admin Prices"],
  summary: "Create or update facility-specific test price with price history",
  middleware: [requirePermission("test_price:manage")] as const,
  request: {
    body: {
      content: { "application/json": { schema: AdminTestPriceUpsertSchema } },
    },
  },
  responses: {
    200: createApiResponseSchema(
      AdminTestPriceRecordSchema,
      "মূল্য সংরক্ষণ হয়েছে",
    ),
    409: createErrorResponseSchema("সর্বশেষ সংস্করণ প্রদান করুন।"),
  },
})

const priceHistoryRoute = createRoute({
  method: "get",
  path: "/test-prices/{id}/history",
  operationId: "listAdminTestPriceHistory",
  security: sessionSecurity,
  tags: ["Admin Prices"],
  summary: "List historical price changes for a test price record",
  middleware: [requirePermission("test_price:manage")] as const,
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(
      z.array(AdminTestPriceHistoryItemSchema),
      "মূল্য ইতিহাস",
    ),
  },
})

adminTestsRouter.openapi(
  listTestsRoute,
  catchAsyncWithDb<typeof listTestsRoute>(async (c) => {
    const data = await listAdminMedicalTests(c.get("db")!)
    return sendResponse(c, {
      statusCode: 200,
      message: "টেস্ট তালিকা পাওয়া গেছে।",
      data,
    })
  }),
)

adminTestsRouter.openapi(
  createTestRoute,
  catchAsyncWithDb<typeof createTestRoute>(async (c) => {
    const data = await createAdminMedicalTest(
      c.get("db")!,
      c.get("user")!,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 201,
      message: "টেস্ট যুক্ত হয়েছে।",
      data,
    })
  }),
)

adminTestsRouter.openapi(
  listPricesRoute,
  catchAsyncWithDb<typeof listPricesRoute>(async (c) => {
    const result = await listAdminTestPrices(
      c.get("db")!,
      c.get("user")!,
      c.req.valid("query"),
    )
    return sendPaginatedResponse(c, {
      message: "পরীক্ষার মূল্য তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  }),
)

adminTestsRouter.openapi(
  priceDetailRoute,
  catchAsyncWithDb<typeof priceDetailRoute>(async (c) => {
    const data = await getAdminTestPrice(
      c.get("db")!,
      c.get("user")!,
      c.req.valid("param").id,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "পরীক্ষার মূল্য পাওয়া গেছে।",
      data,
    })
  }),
)

adminTestsRouter.openapi(
  upsertPriceRoute,
  catchAsyncWithDb<typeof upsertPriceRoute>(async (c) => {
    const data = await upsertAdminTestPrice(
      c.get("db")!,
      c.get("user")!,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "পরীক্ষার মূল্য সংরক্ষিত হয়েছে।",
      data: toAdminTestPriceRecord(data),
    })
  }),
)

adminTestsRouter.openapi(
  priceHistoryRoute,
  catchAsyncWithDb<typeof priceHistoryRoute>(async (c) => {
    const { id } = c.req.valid("param")
    const data = await listAdminTestPriceHistory(
      c.get("db")!,
      id,
      c.get("user")!,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "মূল্যের ইতিহাস পাওয়া গেছে।",
      data,
    })
  }),
)

const archivePriceRoute = createRoute({
  method: "delete",
  path: "/test-prices/{id}",
  operationId: "archiveAdminTestPrice",
  security: sessionSecurity,
  tags: ["Admin Prices"],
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
      "পরীক্ষার মূল্য আর্কাইভ হয়েছে।",
    ),
    404: createErrorResponseSchema("পরীক্ষার মূল্য খুঁজে পাওয়া যায়নি।"),
  },
})
adminTestsRouter.openapi(
  archivePriceRoute,
  catchAsyncWithDb<typeof archivePriceRoute>(async (c) => {
    const data = await archiveAdminTestPrice(
      c.get("db")!,
      c.get("user")!,
      c.req.valid("param").id,
      c.req.valid("json")?.reason,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "পরীক্ষার মূল্য আর্কাইভ হয়েছে।",
      data,
    })
  }),
)

export default adminTestsRouter
