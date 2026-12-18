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
  getPublishedDoctorBySlug,
  listDoctorChambers,
  listPublishedDoctors,
} from "./doctors.service"
import { doctorListQuerySchema } from "./doctors.validation"

const doctorsRouter = new OpenAPIHono<AppContext>({ defaultHook })

const listDoctorsRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listDoctors",
  tags: ["Doctors"],
  summary: "List and filter published doctors",
  middleware: [dbMiddleware] as const,
  request: { query: doctorListQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(z.unknown(), "ডাক্তার তালিকা"),
  },
})

const getDoctorBySlugRoute = createRoute({
  method: "get",
  path: "/{slug}",
  operationId: "getDoctorBySlug",
  tags: ["Doctors"],
  summary: "Get doctor profile, chambers, schedules, and approved reviews",
  middleware: [dbMiddleware] as const,
  request: { params: slugParamSchema },
  responses: {
    200: createApiResponseSchema(z.unknown(), "ডাক্তারের বিস্তারিত তথ্য"),
    404: createErrorResponseSchema("ডাক্তারের তথ্য খুঁজে পাওয়া যায়নি।"),
  },
})

const getDoctorChambersRoute = createRoute({
  method: "get",
  path: "/{id}/chambers",
  operationId: "listDoctorChambers",
  tags: ["Chambers"],
  summary: "List independent chambers and weekly schedules for a doctor",
  middleware: [dbMiddleware] as const,
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(z.array(z.unknown()), "চেম্বার ও সময়সূচি"),
  },
})

doctorsRouter.openapi(
  listDoctorsRoute,
  catchAsync<typeof listDoctorsRoute, AppContext>(async (c) => {
    const query = c.req.valid("query")
    const result = await listPublishedDoctors(c.get("db")!, query)
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "ডাক্তার তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  }),
)

doctorsRouter.openapi(
  getDoctorBySlugRoute,
  catchAsync<typeof getDoctorBySlugRoute, AppContext>(async (c) => {
    const { slug } = c.req.valid("param")
    const data = await getPublishedDoctorBySlug(c.get("db")!, slug)
    return sendResponse(c, {
      statusCode: 200,
      message: "ডাক্তারের বিস্তারিত তথ্য পাওয়া গেছে।",
      data,
    })
  }),
)

doctorsRouter.openapi(
  getDoctorChambersRoute,
  catchAsync<typeof getDoctorChambersRoute, AppContext>(async (c) => {
    const { id } = c.req.valid("param")
    const data = await listDoctorChambers(c.get("db")!, id)
    return sendResponse(c, {
      statusCode: 200,
      message: "চেম্বার তালিকা পাওয়া গেছে।",
      data,
    })
  }),
)

export default doctorsRouter
