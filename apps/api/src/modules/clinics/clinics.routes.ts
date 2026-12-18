import {
  ClinicChamberItemSchema,
  ClinicDetailWithServicesSchema,
  ClinicTestPriceItemSchema,
  DoctorSummarySchema,
  FacilityServiceItemSchema,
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
  paginationQuerySchema,
  slugParamSchema,
  uuidParamSchema,
} from "../../validators/common.validator"
import * as clinicsController from "./clinics.controller"
import { listClinicsQuerySchema } from "./clinics.validation"

export const listClinicsRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listClinics",
  tags: ["Clinics"],
  summary: "List published clinics and diagnostic centers",
  request: { query: listClinicsQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(
      PublicFacilityListItemSchema,
      "ক্লিনিক ও ডায়াগনস্টিক তালিকা",
    ),
  },
})

export const getClinicBySlugRoute = createRoute({
  method: "get",
  path: "/{slug}",
  operationId: "getClinicBySlug",
  tags: ["Clinics"],
  summary: "Get clinic or diagnostic center details",
  request: { params: slugParamSchema },
  responses: {
    200: createApiResponseSchema(
      ClinicDetailWithServicesSchema,
      "প্রতিষ্ঠানের বিস্তারিত তথ্য",
    ),
    404: createErrorResponseSchema("তথ্য খুঁজে পাওয়া যায়নি।"),
  },
})

export const listClinicDoctorsRoute = createRoute({
  method: "get",
  path: "/{id}/doctors",
  operationId: "listClinicDoctors",
  tags: ["Clinics"],
  summary: "List published doctors practicing at a clinic",
  request: { params: uuidParamSchema, query: paginationQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(
      DoctorSummarySchema,
      "প্রতিষ্ঠানের ডাক্তারগণ",
    ),
  },
})

export const listClinicChambersRoute = createRoute({
  method: "get",
  path: "/{id}/chambers",
  operationId: "listClinicChambers",
  tags: ["Clinics"],
  summary: "List active chambers at a clinic",
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(
      z.array(ClinicChamberItemSchema),
      "প্রতিষ্ঠানের চেম্বারসমূহ",
    ),
  },
})

export const listClinicServicesRoute = createRoute({
  method: "get",
  path: "/{id}/services",
  operationId: "listClinicServices",
  tags: ["Healthcare Services"],
  summary: "List healthcare services offered by a clinic",
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(
      z.array(FacilityServiceItemSchema),
      "প্রতিষ্ঠানের সেবাসমূহ",
    ),
  },
})

export const listClinicTestsRoute = createRoute({
  method: "get",
  path: "/{id}/tests",
  operationId: "listClinicTestPrices",
  tags: ["Test Prices"],
  summary: "List diagnostic test prices at a clinic",
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(
      z.array(ClinicTestPriceItemSchema),
      "প্রতিষ্ঠানের পরীক্ষার মূল্য",
    ),
  },
})

const clinicsRouter = new OpenAPIHono<AppContext>({ defaultHook })

clinicsRouter.openapi(listClinicsRoute, clinicsController.getClinics)
clinicsRouter.openapi(getClinicBySlugRoute, clinicsController.getClinicDetail)
clinicsRouter.openapi(
  listClinicDoctorsRoute,
  clinicsController.getClinicDoctors,
)
clinicsRouter.openapi(
  listClinicChambersRoute,
  clinicsController.getClinicChambers,
)
clinicsRouter.openapi(
  listClinicServicesRoute,
  clinicsController.getClinicServices,
)
clinicsRouter.openapi(listClinicTestsRoute, clinicsController.getClinicTests)

export default clinicsRouter
