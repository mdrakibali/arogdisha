import {
  AmbulanceFareItemSchema,
  AmbulanceSummarySchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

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
import * as ambulancesController from "./ambulances.controller"
import { AmbulanceListQuerySchema } from "./ambulances.validation"

export const listAmbulancesRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listAmbulances",
  tags: ["Ambulances"],
  summary: "List published ambulance services in Thakurgaon",
  request: { query: AmbulanceListQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(
      AmbulanceSummarySchema,
      "অ্যাম্বুলেন্স তালিকা",
    ),
  },
})

export const getAmbulanceBySlugRoute = createRoute({
  method: "get",
  path: "/{slug}",
  operationId: "getAmbulanceBySlug",
  tags: ["Ambulances"],
  summary: "Get ambulance service details by slug",
  request: { params: slugParamSchema },
  responses: {
    200: createApiResponseSchema(
      AmbulanceSummarySchema,
      "অ্যাম্বুলেন্সের বিস্তারিত তথ্য",
    ),
    404: createErrorResponseSchema("অ্যাম্বুলেন্স সেবার তথ্য খুঁজে পাওয়া যায়নি।"),
  },
})

export const listAmbulanceFaresRoute = createRoute({
  method: "get",
  path: "/{id}/fares",
  operationId: "listAmbulanceFares",
  tags: ["Ambulances"],
  summary: "Get published fare information for an ambulance service",
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(
      z.array(AmbulanceFareItemSchema),
      "অ্যাম্বুলেন্স ভাড়ার তথ্য",
    ),
    404: createErrorResponseSchema("অ্যাম্বুলেন্স সেবার তথ্য খুঁজে পাওয়া যায়নি।"),
  },
})

const ambulancesRouter = new OpenAPIHono<AppContext>({ defaultHook })

ambulancesRouter.openapi(
  listAmbulancesRoute,
  ambulancesController.getAmbulances,
)
ambulancesRouter.openapi(
  getAmbulanceBySlugRoute,
  ambulancesController.getAmbulanceDetail,
)
ambulancesRouter.openapi(
  listAmbulanceFaresRoute,
  ambulancesController.getAmbulanceFares,
)

export default ambulancesRouter
