import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { dbMiddleware } from "../../middleware/db.middleware"
import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  sendResponse,
} from "../../utils/apiResponse"
import { catchAsync } from "../../utils/catchAsync"
import { listPublishedDoctors } from "../doctors/doctors.service"
import {
  getPrimaryHospital,
  listHospitalContacts,
  listHospitalDepartments,
  listHospitalFees,
  listHospitalServices,
} from "./hospital.service"

const hospitalRouter = new OpenAPIHono<AppContext>({ defaultHook })

const getHospitalRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "getPrimaryHospital",
  tags: ["Hospital"],
  summary: "Get Thakurgaon 250-bed Hospital profile and visitor guide",
  middleware: [dbMiddleware] as const,
  responses: {
    200: createApiResponseSchema(z.unknown(), "হাসপাতালের তথ্য"),
    404: createErrorResponseSchema("হাসপাতালের তথ্য পাওয়া যায়নি।"),
  },
})

const getHospitalDepartmentsRoute = createRoute({
  method: "get",
  path: "/departments",
  operationId: "listHospitalDepartments",
  tags: ["Hospital"],
  summary: "List hospital departments and OPD hours",
  middleware: [dbMiddleware] as const,
  responses: {
    200: createApiResponseSchema(z.array(z.unknown()), "হাসপাতালের বিভাগসমূহ"),
  },
})

const getHospitalServicesRoute = createRoute({
  method: "get",
  path: "/services",
  operationId: "listHospitalServices",
  tags: ["Hospital"],
  summary: "List hospital services",
  middleware: [dbMiddleware] as const,
  responses: {
    200: createApiResponseSchema(z.array(z.unknown()), "হাসপাতালের সেবাসমূহ"),
  },
})

const getHospitalFeesRoute = createRoute({
  method: "get",
  path: "/fees",
  operationId: "listHospitalFees",
  tags: ["Hospital"],
  summary: "List published government hospital fees",
  middleware: [dbMiddleware] as const,
  responses: {
    200: createApiResponseSchema(z.array(z.unknown()), "সরকারি ফি তালিকা"),
  },
})

const getHospitalDoctorsRoute = createRoute({
  method: "get",
  path: "/doctors",
  operationId: "listHospitalDoctors",
  tags: ["Hospital"],
  summary: "List doctors affiliated with the hospital",
  middleware: [dbMiddleware] as const,
  responses: {
    200: createApiResponseSchema(z.array(z.unknown()), "হাসপাতালের ডাক্তারগণ"),
  },
})

const getHospitalContactsRoute = createRoute({
  method: "get",
  path: "/contacts",
  operationId: "listHospitalContacts",
  tags: ["Hospital"],
  summary: "List hospital and emergency contacts",
  middleware: [dbMiddleware] as const,
  responses: {
    200: createApiResponseSchema(z.unknown(), "জরুরি যোগাযোগ নম্বর"),
  },
})

hospitalRouter.openapi(
  getHospitalRoute,
  catchAsync<typeof getHospitalRoute, AppContext>(async (c) => {
    const data = await getPrimaryHospital(c.get("db")!)
    return sendResponse(c, { statusCode: 200, message: "হাসপাতালের তথ্য পাওয়া গেছে।", data })
  }),
)

hospitalRouter.openapi(
  getHospitalDepartmentsRoute,
  catchAsync<typeof getHospitalDepartmentsRoute, AppContext>(async (c) => {
    const data = await listHospitalDepartments(c.get("db")!)
    return sendResponse(c, { statusCode: 200, message: "বিভাগ তালিকা পাওয়া গেছে।", data })
  }),
)

hospitalRouter.openapi(
  getHospitalServicesRoute,
  catchAsync<typeof getHospitalServicesRoute, AppContext>(async (c) => {
    const data = await listHospitalServices(c.get("db")!)
    return sendResponse(c, { statusCode: 200, message: "সেবা তালিকা পাওয়া গেছে।", data })
  }),
)

hospitalRouter.openapi(
  getHospitalFeesRoute,
  catchAsync<typeof getHospitalFeesRoute, AppContext>(async (c) => {
    const data = await listHospitalFees(c.get("db")!)
    return sendResponse(c, { statusCode: 200, message: "সরকারি ফি তালিকা পাওয়া গেছে।", data })
  }),
)

hospitalRouter.openapi(
  getHospitalDoctorsRoute,
  catchAsync<typeof getHospitalDoctorsRoute, AppContext>(async (c) => {
    const db = c.get("db")!
    const hospital = await getPrimaryHospital(db)
    const result = await listPublishedDoctors(db, { facilityId: hospital.id })
    return sendResponse(c, {
      statusCode: 200,
      message: "হাসপাতালের ডাক্তার তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  }),
)

hospitalRouter.openapi(
  getHospitalContactsRoute,
  catchAsync<typeof getHospitalContactsRoute, AppContext>(async (c) => {
    const data = await listHospitalContacts(c.get("db")!)
    return sendResponse(c, { statusCode: 200, message: "যোগাযোগ তথ্য পাওয়া গেছে।", data })
  }),
)

export default hospitalRouter
