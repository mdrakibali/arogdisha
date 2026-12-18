import {
  FacilityServiceItemSchema,
  PublicFacilityDetailSchema,
  PublicFacilityListItemSchema,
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
import * as pharmaciesController from "./pharmacies.controller"
import { listPharmaciesQuerySchema } from "./pharmacies.validation"

export const listPharmaciesRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listPharmacies",
  tags: ["Pharmacies"],
  summary: "List published pharmacies in Thakurgaon",
  request: { query: listPharmaciesQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(
      PublicFacilityListItemSchema,
      "ফার্মেসি তালিকা",
    ),
  },
})

export const getPharmacyBySlugRoute = createRoute({
  method: "get",
  path: "/{slug}",
  operationId: "getPharmacyBySlug",
  tags: ["Pharmacies"],
  summary: "Get pharmacy details by slug",
  request: { params: slugParamSchema },
  responses: {
    200: createApiResponseSchema(
      PublicFacilityDetailSchema,
      "ফার্মেসির বিস্তারিত তথ্য",
    ),
    404: createErrorResponseSchema("ফার্মেসির তথ্য খুঁজে পাওয়া যায়নি।"),
  },
})

export const listPharmacyServicesRoute = createRoute({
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

const pharmaciesRouter = new OpenAPIHono<AppContext>({ defaultHook })

pharmaciesRouter.openapi(
  listPharmaciesRoute,
  pharmaciesController.getPharmacies,
)
pharmaciesRouter.openapi(
  getPharmacyBySlugRoute,
  pharmaciesController.getPharmacyDetail,
)
pharmaciesRouter.openapi(
  listPharmacyServicesRoute,
  pharmaciesController.getPharmacyServices,
)

export default pharmaciesRouter
