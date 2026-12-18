import {
  DoctorChamberSummarySchema,
  DoctorDetailSchema,
  DoctorSummarySchema,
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
import * as doctorsController from "./doctors.controller"
import { doctorListQuerySchema } from "./doctors.validation"

export const listDoctorsRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listDoctors",
  tags: ["Doctors"],
  summary: "List and filter published doctors",
  request: { query: doctorListQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(DoctorSummarySchema, "ডাক্তার তালিকা"),
  },
})

export const getDoctorBySlugRoute = createRoute({
  method: "get",
  path: "/{slug}",
  operationId: "getDoctorBySlug",
  tags: ["Doctors"],
  summary: "Get doctor profile, chambers, schedules, and approved reviews",
  request: { params: slugParamSchema },
  responses: {
    200: createApiResponseSchema(DoctorDetailSchema, "ডাক্তারের বিস্তারিত তথ্য"),
    404: createErrorResponseSchema("ডাক্তারের তথ্য খুঁজে পাওয়া যায়নি।"),
  },
})

export const getDoctorChambersRoute = createRoute({
  method: "get",
  path: "/{id}/chambers",
  operationId: "listDoctorChambers",
  tags: ["Chambers"],
  summary: "List independent chambers and weekly schedules for a doctor",
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(
      z.array(DoctorChamberSummarySchema),
      "চেম্বার ও সময়সূচি",
    ),
  },
})

const doctorsRouter = new OpenAPIHono<AppContext>({ defaultHook })

doctorsRouter.openapi(listDoctorsRoute, doctorsController.getDoctors)
doctorsRouter.openapi(getDoctorBySlugRoute, doctorsController.getDoctorDetail)
doctorsRouter.openapi(
  getDoctorChambersRoute,
  doctorsController.getDoctorChambers,
)

export default doctorsRouter
