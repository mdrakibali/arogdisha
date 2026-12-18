import {
  MedicalTestCatalogItemSchema,
  TestPriceComparisonRowSchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute } from "@hono/zod-openapi"

import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  createPaginatedApiResponseSchema,
} from "../../utils/apiResponse"
import {
  slugParamSchema,
  uuidParamSchema,
} from "../../validators/common.validator"
import * as testsController from "./tests.controller"
import { testListQuerySchema, testPricesQuerySchema } from "./tests.validation"

export const listTestsRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listMedicalTests",
  tags: ["Diagnostic Tests"],
  summary: "List diagnostic tests catalog",
  request: { query: testListQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(
      MedicalTestCatalogItemSchema,
      "মেডিকেল টেস্ট তালিকা",
    ),
  },
})

export const getTestBySlugRoute = createRoute({
  method: "get",
  path: "/{slug}",
  operationId: "getMedicalTestBySlug",
  tags: ["Diagnostic Tests"],
  summary: "Get diagnostic test details by slug",
  request: { params: slugParamSchema },
  responses: {
    200: createApiResponseSchema(MedicalTestCatalogItemSchema, "টেস্টের তথ্য"),
    404: createErrorResponseSchema("টেস্ট খুঁজে পাওয়া যায়নি।"),
  },
})

export const listTestPricesRoute = createRoute({
  method: "get",
  path: "/{id}/prices",
  operationId: "listTestPrices",
  tags: ["Test Prices"],
  summary: "Compare published test prices across facilities",
  request: { params: uuidParamSchema, query: testPricesQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(
      TestPriceComparisonRowSchema,
      "পরীক্ষার মূল্য তুলনা",
    ),
  },
})

export const listTestFacilitiesRoute = createRoute({
  method: "get",
  path: "/{id}/facilities",
  operationId: "listTestFacilities",
  tags: ["Diagnostic Tests"],
  summary: "List facilities offering a specific diagnostic test",
  request: { params: uuidParamSchema, query: testPricesQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(
      TestPriceComparisonRowSchema,
      "প্রতিষ্ঠান তালিকা",
    ),
  },
})

const testsRouter = new OpenAPIHono<AppContext>({ defaultHook })

testsRouter.openapi(listTestsRoute, testsController.getTests)
testsRouter.openapi(getTestBySlugRoute, testsController.getTestDetail)
testsRouter.openapi(listTestPricesRoute, testsController.getTestPrices)
testsRouter.openapi(listTestFacilitiesRoute, testsController.getTestFacilities)

export default testsRouter
