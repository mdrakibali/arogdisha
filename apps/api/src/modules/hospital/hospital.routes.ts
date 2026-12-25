import {
  ClinicTestPriceItemSchema,
  DirectoryListQuerySchema,
  DoctorSummarySchema,
  FacilityServiceItemSchema,
  HospitalContactsSchema,
  HospitalDepartmentItemSchema,
  HospitalDetailSchema,
  HospitalFeeItemSchema,
  PaginationQuerySchema,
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
import { slugParamSchema } from "../../validators/common.validator"
import * as hospitalController from "./hospital.controller"

/** Omit `slug` to read the primary hospital. */
const hospitalQuerySchema = slugParamSchema.partial()

export const listHospitalsRoute = createRoute({
  method: "get",
  path: "/directory",
  operationId: "listHospitals",
  tags: ["Hospital"],
  summary: "List published hospitals, primary hospital first",
  request: { query: DirectoryListQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(
      PublicFacilityListItemSchema,
      "হাসপাতালের তালিকা",
    ),
    400: createErrorResponseSchema("অবৈধ পৃষ্ঠা বা সীমা।"),
  },
})

export const getHospitalRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "getPrimaryHospital",
  tags: ["Hospital"],
  summary: "Get the primary (or requested) hospital profile and visitor guide",
  request: { query: hospitalQuerySchema },
  responses: {
    200: createApiResponseSchema(HospitalDetailSchema, "হাসপাতালের তথ্য"),
    404: createErrorResponseSchema("হাসপাতালের তথ্য পাওয়া যায়নি।"),
  },
})

export const getHospitalDepartmentsRoute = createRoute({
  method: "get",
  path: "/departments",
  operationId: "listHospitalDepartments",
  tags: ["Hospital"],
  summary: "List hospital departments and OPD hours",
  request: { query: hospitalQuerySchema },
  responses: {
    200: createApiResponseSchema(
      z.array(HospitalDepartmentItemSchema),
      "হাসপাতালের বিভাগসমূহ",
    ),
  },
})

export const getHospitalServicesRoute = createRoute({
  method: "get",
  path: "/services",
  operationId: "listHospitalServices",
  tags: ["Hospital"],
  summary: "List hospital services",
  request: { query: hospitalQuerySchema },
  responses: {
    200: createApiResponseSchema(
      z.array(FacilityServiceItemSchema),
      "হাসপাতালের সেবাসমূহ",
    ),
  },
})

export const getHospitalFeesRoute = createRoute({
  method: "get",
  path: "/fees",
  operationId: "listHospitalFees",
  tags: ["Hospital"],
  summary: "List published government hospital fees",
  request: { query: hospitalQuerySchema },
  responses: {
    200: createApiResponseSchema(
      z.array(HospitalFeeItemSchema),
      "সরকারি ফি তালিকা",
    ),
  },
})

export const getHospitalTestsRoute = createRoute({
  method: "get",
  path: "/tests",
  operationId: "listHospitalTestPrices",
  tags: ["Hospital"],
  summary: "List diagnostic test prices at a hospital",
  request: { query: hospitalQuerySchema },
  responses: {
    200: createApiResponseSchema(
      z.array(ClinicTestPriceItemSchema),
      "হাসপাতালের পরীক্ষার মূল্য",
    ),
  },
})

export const getHospitalDoctorsRoute = createRoute({
  method: "get",
  path: "/doctors",
  operationId: "listHospitalDoctors",
  tags: ["Hospital"],
  summary: "List doctors affiliated with the hospital",
  request: { query: PaginationQuerySchema.extend(hospitalQuerySchema.shape) },
  responses: {
    200: createPaginatedApiResponseSchema(
      DoctorSummarySchema,
      "হাসপাতালের ডাক্তারগণ",
    ),
    400: createErrorResponseSchema("অবৈধ পৃষ্ঠা বা সীমা।"),
  },
})

export const getHospitalContactsRoute = createRoute({
  method: "get",
  path: "/contacts",
  operationId: "listHospitalContacts",
  tags: ["Hospital"],
  summary: "List hospital and emergency contacts",
  request: { query: hospitalQuerySchema },
  responses: {
    200: createApiResponseSchema(HospitalContactsSchema, "জরুরি যোগাযোগ নম্বর"),
  },
})

const hospitalRouter = new OpenAPIHono<AppContext>({ defaultHook })

hospitalRouter.openapi(listHospitalsRoute, hospitalController.listHospitals)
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
  getHospitalTestsRoute,
  hospitalController.getHospitalTests,
)
hospitalRouter.openapi(
  getHospitalDoctorsRoute,
  hospitalController.getHospitalDoctors,
)
hospitalRouter.openapi(
  getHospitalContactsRoute,
  hospitalController.getHospitalContacts,
)

export default hospitalRouter
