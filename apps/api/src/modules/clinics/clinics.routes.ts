import { ThakurgaonUpazilaSlugSchema } from "@arogdisha/contracts"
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
import { listPublishedDoctors } from "../doctors/doctors.service"
import {
  listFacilityServices,
  listPublishedFacilities,
} from "../facilities/facilities.service"
import {
  assertPublishedClinicExists,
  getClinicBySlug,
  listClinicChambers,
  listClinicTestPrices,
} from "./clinics.service"

const clinicsRouter = new OpenAPIHono<AppContext>({ defaultHook })

const listClinicsQuerySchema = z.object({
  upazila: ThakurgaonUpazilaSlugSchema.optional(),
  q: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

const listClinicsRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listClinics",
  tags: ["Clinics"],
  summary: "List published clinics and diagnostic centers",
  middleware: [dbMiddleware] as const,
  request: { query: listClinicsQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(z.unknown(), "ক্লিনিক ও ডায়াগনস্টিক তালিকা"),
  },
})

const getClinicBySlugRoute = createRoute({
  method: "get",
  path: "/{slug}",
  operationId: "getClinicBySlug",
  tags: ["Clinics"],
  summary: "Get clinic or diagnostic center details",
  middleware: [dbMiddleware] as const,
  request: { params: slugParamSchema },
  responses: {
    200: createApiResponseSchema(z.unknown(), "প্রতিষ্ঠানের বিস্তারিত তথ্য"),
    404: createErrorResponseSchema("তথ্য খুঁজে পাওয়া যায়নি।"),
  },
})

const listClinicDoctorsRoute = createRoute({
  method: "get",
  path: "/{id}/doctors",
  operationId: "listClinicDoctors",
  tags: ["Clinics"],
  summary: "List published doctors practicing at a clinic",
  middleware: [dbMiddleware] as const,
  request: { params: uuidParamSchema },
  responses: {
    200: createPaginatedApiResponseSchema(z.unknown(), "প্রতিষ্ঠানের ডাক্তারগণ"),
  },
})

const listClinicChambersRoute = createRoute({
  method: "get",
  path: "/{id}/chambers",
  operationId: "listClinicChambers",
  tags: ["Clinics"],
  summary: "List active chambers at a clinic",
  middleware: [dbMiddleware] as const,
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(z.array(z.unknown()), "প্রতিষ্ঠানের চেম্বারসমূহ"),
  },
})

const listClinicServicesRoute = createRoute({
  method: "get",
  path: "/{id}/services",
  operationId: "listClinicServices",
  tags: ["Healthcare Services"],
  summary: "List healthcare services offered by a clinic",
  middleware: [dbMiddleware] as const,
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(z.array(z.unknown()), "প্রতিষ্ঠানের সেবাসমূহ"),
  },
})

const listClinicTestsRoute = createRoute({
  method: "get",
  path: "/{id}/tests",
  operationId: "listClinicTestPrices",
  tags: ["Test Prices"],
  summary: "List diagnostic test prices at a clinic",
  middleware: [dbMiddleware] as const,
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(z.array(z.unknown()), "প্রতিষ্ঠানের পরীক্ষার মূল্য"),
  },
})

clinicsRouter.openapi(
  listClinicsRoute,
  catchAsync<typeof listClinicsRoute, AppContext>(async (c) => {
    const query = c.req.valid("query")
    const result = await listPublishedFacilities(c.get("db")!, {
      facilityType: "clinic_diagnostic",
      upazilaSlug: query.upazila,
      q: query.q,
      page: query.page,
      limit: query.limit,
    })
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "ক্লিনিক ও ডায়াগনস্টিক তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  }),
)

clinicsRouter.openapi(
  getClinicBySlugRoute,
  catchAsync<typeof getClinicBySlugRoute, AppContext>(async (c) => {
    const { slug } = c.req.valid("param")
    const data = await getClinicBySlug(c.get("db")!, slug)
    return sendResponse(c, { statusCode: 200, message: "প্রতিষ্ঠানের তথ্য পাওয়া গেছে।", data })
  }),
)

clinicsRouter.openapi(
  listClinicDoctorsRoute,
  catchAsync<typeof listClinicDoctorsRoute, AppContext>(async (c) => {
    const { id } = c.req.valid("param")
    const db = c.get("db")!
    await assertPublishedClinicExists(db, id)
    const result = await listPublishedDoctors(db, { facilityId: id })
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "প্রতিষ্ঠানের ডাক্তার তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  }),
)

clinicsRouter.openapi(
  listClinicChambersRoute,
  catchAsync<typeof listClinicChambersRoute, AppContext>(async (c) => {
    const { id } = c.req.valid("param")
    const data = await listClinicChambers(c.get("db")!, id)
    return sendResponse(c, { statusCode: 200, message: "চেম্বার তালিকা পাওয়া গেছে।", data })
  }),
)

clinicsRouter.openapi(
  listClinicServicesRoute,
  catchAsync<typeof listClinicServicesRoute, AppContext>(async (c) => {
    const { id } = c.req.valid("param")
    const db = c.get("db")!
    await assertPublishedClinicExists(db, id)
    const data = await listFacilityServices(db, id)
    return sendResponse(c, { statusCode: 200, message: "সেবা তালিকা পাওয়া গেছে।", data })
  }),
)

clinicsRouter.openapi(
  listClinicTestsRoute,
  catchAsync<typeof listClinicTestsRoute, AppContext>(async (c) => {
    const { id } = c.req.valid("param")
    const data = await listClinicTestPrices(c.get("db")!, id)
    return sendResponse(c, { statusCode: 200, message: "পরীক্ষার মূল্য তালিকা পাওয়া গেছে।", data })
  }),
)

export default clinicsRouter
