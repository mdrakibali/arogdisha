import { MedicalTestCatalogItemSchema } from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { dbMiddleware } from "../../middleware/db.middleware"
import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  createPaginatedApiResponseSchema,
  sendPaginatedResponse,
  sendResponse,
} from "../../utils/apiResponse"
import { catchAsync } from "../../utils/catchAsync"
import { slugParamSchema, uuidParamSchema } from "../../validators/common.validator"
import {
  getMedicalTestBySlug,
  listMedicalTests,
  listTestPricesByTestId,
} from "./tests.service"
import { testListQuerySchema, testPricesQuerySchema } from "./tests.validation"

const testsRouter = new OpenAPIHono<AppContext>({ defaultHook })

const listTestsRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listMedicalTests",
  tags: ["Diagnostic Tests"],
  summary: "List diagnostic tests catalog",
  middleware: [dbMiddleware] as const,
  request: { query: testListQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(
      MedicalTestCatalogItemSchema,
      "মেডিকেল টেস্ট তালিকা",
    ),
  },
})

const getTestBySlugRoute = createRoute({
  method: "get",
  path: "/{slug}",
  operationId: "getMedicalTestBySlug",
  tags: ["Diagnostic Tests"],
  summary: "Get diagnostic test details by slug",
  middleware: [dbMiddleware] as const,
  request: { params: slugParamSchema },
  responses: {
    200: createApiResponseSchema(MedicalTestCatalogItemSchema, "টেস্টের তথ্য"),
    404: createErrorResponseSchema("টেস্ট খুঁজে পাওয়া যায়নি।"),
  },
})

const listTestPricesRoute = createRoute({
  method: "get",
  path: "/{id}/prices",
  operationId: "listTestPrices",
  tags: ["Test Prices"],
  summary: "Compare published test prices across facilities",
  middleware: [dbMiddleware] as const,
  request: { params: uuidParamSchema, query: testPricesQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(z.unknown(), "পরীক্ষার মূল্য তুলনা"),
  },
})

const listTestFacilitiesRoute = createRoute({
  method: "get",
  path: "/{id}/facilities",
  operationId: "listTestFacilities",
  tags: ["Diagnostic Tests"],
  summary: "List facilities offering a specific diagnostic test",
  middleware: [dbMiddleware] as const,
  request: { params: uuidParamSchema, query: testPricesQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(z.unknown(), "প্রতিষ্ঠান তালিকা"),
  },
})

testsRouter.openapi(
  listTestsRoute,
  catchAsync<typeof listTestsRoute, AppContext>(async (c) => {
    const query = c.req.valid("query")
    const result = await listMedicalTests(c.get("db")!, query)
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "মেডিকেল টেস্ট তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  }),
)

testsRouter.openapi(
  getTestBySlugRoute,
  catchAsync<typeof getTestBySlugRoute, AppContext>(async (c) => {
    const { slug } = c.req.valid("param")
    const data = await getMedicalTestBySlug(c.get("db")!, slug)
    return sendResponse(c, { statusCode: 200, message: "টেস্টের তথ্য পাওয়া গেছে।", data })
  }),
)

testsRouter.openapi(
  listTestPricesRoute,
  catchAsync<typeof listTestPricesRoute, AppContext>(async (c) => {
    const { id } = c.req.valid("param")
    const query = c.req.valid("query")
    const result = await listTestPricesByTestId(c.get("db")!, id, query)
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "পরীক্ষার মূল্য তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  }),
)

testsRouter.openapi(
  listTestFacilitiesRoute,
  catchAsync<typeof listTestFacilitiesRoute, AppContext>(async (c) => {
    const { id } = c.req.valid("param")
    const query = c.req.valid("query")
    const result = await listTestPricesByTestId(c.get("db")!, id, query)
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "প্রতিষ্ঠান তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  }),
)

export default testsRouter
