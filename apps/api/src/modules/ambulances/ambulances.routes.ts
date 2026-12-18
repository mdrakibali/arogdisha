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
  sendPaginatedResponse,
  sendResponse,
} from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import { slugParamSchema, uuidParamSchema } from "../../validators/common.validator"
import {
  getAmbulanceFaresById,
  getPublishedAmbulanceBySlug,
  listPublishedAmbulances,
} from "./ambulances.service"
import { AmbulanceListQuerySchema } from "./ambulances.validation"

const ambulancesRouter = new OpenAPIHono<AppContext>({ defaultHook })

const listAmbulancesRoute = createRoute({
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

const getAmbulanceBySlugRoute = createRoute({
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

const listAmbulanceFaresRoute = createRoute({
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

ambulancesRouter.openapi(
  listAmbulancesRoute,
  catchAsyncWithDb<typeof listAmbulancesRoute>(async (c) => {
    const query = c.req.valid("query")
    const result = await listPublishedAmbulances(c.get("db")!, query)
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "অ্যাম্বুলেন্স তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  }),
)

ambulancesRouter.openapi(
  getAmbulanceBySlugRoute,
  catchAsyncWithDb<typeof getAmbulanceBySlugRoute>(async (c) => {
    const { slug } = c.req.valid("param")
    const data = await getPublishedAmbulanceBySlug(c.get("db")!, slug)
    return sendResponse(c, {
      statusCode: 200,
      message: "অ্যাম্বুলেন্সের তথ্য পাওয়া গেছে।",
      data,
    })
  }),
)

ambulancesRouter.openapi(
  listAmbulanceFaresRoute,
  catchAsyncWithDb<typeof listAmbulanceFaresRoute>(async (c) => {
    const { id } = c.req.valid("param")
    const data = await getAmbulanceFaresById(c.get("db")!, id)
    return sendResponse(c, {
      statusCode: 200,
      message: "অ্যাম্বুলেন্স ভাড়ার তথ্য পাওয়া গেছে।",
      data,
    })
  }),
)

export default ambulancesRouter
