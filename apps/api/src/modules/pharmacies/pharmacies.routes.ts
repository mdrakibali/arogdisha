import {
  FacilityServiceItemSchema,
  ThakurgaonUpazilaSlugSchema,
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
  listFacilityServices,
  listPublishedFacilities,
} from "../facilities/facilities.service"
import {
  assertPublishedPharmacyExists,
  getPharmacyBySlug,
} from "./pharmacies.service"

const pharmaciesRouter = new OpenAPIHono<AppContext>({ defaultHook })

const listPharmaciesQuerySchema = z.object({
  upazila: ThakurgaonUpazilaSlugSchema.optional(),
  q: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

const listPharmaciesRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listPharmacies",
  tags: ["Pharmacies"],
  summary: "List published pharmacies in Thakurgaon",
  request: { query: listPharmaciesQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(z.unknown(), "ফার্মেসি তালিকা"),
  },
})

const getPharmacyBySlugRoute = createRoute({
  method: "get",
  path: "/{slug}",
  operationId: "getPharmacyBySlug",
  tags: ["Pharmacies"],
  summary: "Get pharmacy details by slug",
  request: { params: slugParamSchema },
  responses: {
    200: createApiResponseSchema(z.unknown(), "ফার্মেসির বিস্তারিত তথ্য"),
    404: createErrorResponseSchema("ফার্মেসির তথ্য খুঁজে পাওয়া যায়নি।"),
  },
})

const listPharmacyServicesRoute = createRoute({
  method: "get",
  path: "/{id}/services",
  operationId: "listPharmacyServices",
  tags: ["Pharmacies"],
  summary: "List services offered by a pharmacy",
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(
      z.array(FacilityServiceItemSchema),
      "ফার্মেসির সেবাসমূহ",
    ),
    404: createErrorResponseSchema("ফার্মেসির তথ্য খুঁজে পাওয়া যায়নি।"),
  },
})

pharmaciesRouter.openapi(
  listPharmaciesRoute,
  catchAsyncWithDb<typeof listPharmaciesRoute>(async (c) => {
    const query = c.req.valid("query")
    const result = await listPublishedFacilities(c.get("db")!, {
      facilityType: "pharmacy",
      upazilaSlug: query.upazila,
      q: query.q,
      page: query.page,
      limit: query.limit,
    })
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "ফার্মেসি তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  }),
)

pharmaciesRouter.openapi(
  getPharmacyBySlugRoute,
  catchAsyncWithDb<typeof getPharmacyBySlugRoute>(async (c) => {
    const { slug } = c.req.valid("param")
    const data = await getPharmacyBySlug(c.get("db")!, slug)
    return sendResponse(c, {
      statusCode: 200,
      message: "ফার্মেসির তথ্য পাওয়া গেছে।",
      data,
    })
  }),
)

pharmaciesRouter.openapi(
  listPharmacyServicesRoute,
  catchAsyncWithDb<typeof listPharmacyServicesRoute>(async (c) => {
    const { id } = c.req.valid("param")
    const db = c.get("db")!
    await assertPublishedPharmacyExists(db, id)
    const data = await listFacilityServices(db, id)
    return sendResponse(c, {
      statusCode: 200,
      message: "ফার্মেসির সেবাসমূহ পাওয়া গেছে।",
      data,
    })
  }),
)

export default pharmaciesRouter
