import {
  AdminMedicalTestInputSchema,
  AdminTestPriceUpsertSchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { requirePermission } from "../../../middleware/authorization"
import { defaultHook } from "../../../middleware/defaultHook"
import type { AppContext } from "../../../types/env"
import {
  createApiResponseSchema,
  sendResponse,
} from "../../../utils/apiResponse"
import { catchAsyncWithDb } from "../../../utils/catchAsync"
import { uuidParamSchema } from "../../../validators/common.validator"
import {
  createAdminMedicalTest,
  listAdminMedicalTests,
  listAdminTestPriceHistory,
  upsertAdminTestPrice,
} from "./admin-tests.service"

const adminTestsRouter = new OpenAPIHono<AppContext>({ defaultHook })

const listTestsRoute = createRoute({
  method: "get",
  path: "/tests",
  operationId: "listAdminMedicalTests",
  tags: ["Admin Diagnostic Tests"],
  summary: "List diagnostic tests catalog for admin",
  middleware: [requirePermission("test_price:manage")] as const,
  responses: {
    200: createApiResponseSchema(z.array(z.unknown()), "টেস্ট ক্যাটালগ"),
  },
})

const createTestRoute = createRoute({
  method: "post",
  path: "/tests",
  operationId: "createAdminMedicalTest",
  tags: ["Admin Diagnostic Tests"],
  summary: "Create a new diagnostic test catalog item",
  middleware: [requirePermission("test_price:manage")] as const,
  request: {
    body: {
      content: { "application/json": { schema: AdminMedicalTestInputSchema } },
    },
  },
  responses: {
    201: createApiResponseSchema(z.unknown(), "টেস্ট তৈরি হয়েছে"),
  },
})

const upsertPriceRoute = createRoute({
  method: "post",
  path: "/test-prices",
  operationId: "upsertAdminTestPrice",
  tags: ["Admin Prices"],
  summary: "Create or update facility-specific test price with price history",
  middleware: [requirePermission("test_price:manage")] as const,
  request: {
    body: {
      content: { "application/json": { schema: AdminTestPriceUpsertSchema } },
    },
  },
  responses: {
    200: createApiResponseSchema(z.unknown(), "মূল্য সংরক্ষণ হয়েছে"),
  },
})

const priceHistoryRoute = createRoute({
  method: "get",
  path: "/test-prices/{id}/history",
  operationId: "listAdminTestPriceHistory",
  tags: ["Admin Prices"],
  summary: "List historical price changes for a test price record",
  middleware: [requirePermission("test_price:manage")] as const,
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(z.array(z.unknown()), "মূল্য ইতিহাস"),
  },
})

adminTestsRouter.openapi(
  listTestsRoute,
  catchAsyncWithDb<typeof listTestsRoute>(async (c) => {
    const data = await listAdminMedicalTests(c.get("db")!)
    return sendResponse(c, { statusCode: 200, message: "টেস্ট তালিকা পাওয়া গেছে।", data })
  }),
)

adminTestsRouter.openapi(
  createTestRoute,
  catchAsyncWithDb<typeof createTestRoute>(async (c) => {
    const data = await createAdminMedicalTest(
      c.get("db")!,
      c.get("user")!.id,
      c.req.valid("json"),
    )
    return sendResponse(c, { statusCode: 201, message: "টেস্ট যুক্ত হয়েছে।", data })
  }),
)

adminTestsRouter.openapi(
  upsertPriceRoute,
  catchAsyncWithDb<typeof upsertPriceRoute>(async (c) => {
    const data = await upsertAdminTestPrice(
      c.get("db")!,
      c.get("user")!.id,
      c.req.valid("json"),
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "পরীক্ষার মূল্য সংরক্ষিত হয়েছে।",
      data,
    })
  }),
)

adminTestsRouter.openapi(
  priceHistoryRoute,
  catchAsyncWithDb<typeof priceHistoryRoute>(async (c) => {
    const { id } = c.req.valid("param")
    const data = await listAdminTestPriceHistory(c.get("db")!, id)
    return sendResponse(c, {
      statusCode: 200,
      message: "মূল্যের ইতিহাস পাওয়া গেছে।",
      data,
    })
  }),
)

export default adminTestsRouter
