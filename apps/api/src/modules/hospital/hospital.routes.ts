import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  createPaginatedApiResponseSchema,
} from "../../utils/apiResponse"
import * as hospitalController from "./hospital.controller"

export const getHospitalRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "getPrimaryHospital",
  tags: ["Hospital"],
  summary: "Get Thakurgaon 250-bed Hospital profile and visitor guide",
  responses: {
    200: createApiResponseSchema(z.unknown(), "হাসপাতালের তথ্য"),
    404: createErrorResponseSchema("হাসপাতালের তথ্য পাওয়া যায়নি।"),
  },
})

export const getHospitalDepartmentsRoute = createRoute({
  method: "get",
  path: "/departments",
  operationId: "listHospitalDepartments",
  tags: ["Hospital"],
  summary: "List hospital departments and OPD hours",
  responses: {
    200: createApiResponseSchema(z.array(z.unknown()), "হাসপাতালের বিভাগসমূহ"),
  },
})

export const getHospitalServicesRoute = createRoute({
  method: "get",
  path: "/services",
  operationId: "listHospitalServices",
  tags: ["Hospital"],
  summary: "List hospital services",
  responses: {
    200: createApiResponseSchema(z.array(z.unknown()), "হাসপাতালের সেবাসমূহ"),
  },
})

export const getHospitalFeesRoute = createRoute({
  method: "get",
  path: "/fees",
  operationId: "listHospitalFees",
  tags: ["Hospital"],
  summary: "List published government hospital fees",
  responses: {
    200: createApiResponseSchema(z.array(z.unknown()), "সরকারি ফি তালিকা"),
  },
})

export const getHospitalDoctorsRoute = createRoute({
  method: "get",
  path: "/doctors",
  operationId: "listHospitalDoctors",
  tags: ["Hospital"],
  summary: "List doctors affiliated with the hospital",
  responses: {
    200: createPaginatedApiResponseSchema(z.unknown(), "হাসপাতালের ডাক্তারগণ"),
  },
})

export const getHospitalContactsRoute = createRoute({
  method: "get",
  path: "/contacts",
  operationId: "listHospitalContacts",
  tags: ["Hospital"],
  summary: "List hospital and emergency contacts",
  responses: {
    200: createApiResponseSchema(z.unknown(), "জরুরি যোগাযোগ নম্বর"),
  },
})

const hospitalRouter = new OpenAPIHono<AppContext>({ defaultHook })

hospitalRouter.openapi(getHospitalRoute, hospitalController.getHospital)
hospitalRouter.openapi(
  getHospitalDepartmentsRoute,
  hospitalController.getHospitalDepartments,
)
hospitalRouter.openapi(
  getHospitalServicesRoute,
  hospitalController.getHospitalServices,
)
hospitalRouter.openapi(getHospitalFeesRoute, hospitalController.getHospitalFees)
hospitalRouter.openapi(
  getHospitalDoctorsRoute,
  hospitalController.getHospitalDoctors,
)
hospitalRouter.openapi(
  getHospitalContactsRoute,
  hospitalController.getHospitalContacts,
)

export default hospitalRouter
