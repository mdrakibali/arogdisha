import {
  BloodBankServiceFeeItemSchema,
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
import * as bloodBanksController from "./blood-banks.controller"
import { listBloodBanksQuerySchema } from "./blood-banks.validation"

export const listBloodBanksRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listBloodBanks",
  tags: ["Blood Banks"],
  summary: "List published blood banks in Thakurgaon",
  request: { query: listBloodBanksQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(
      PublicFacilityListItemSchema,
      "ব্লাড ব্যাংক তালিকা",
    ),
  },
})

export const getBloodBankBySlugRoute = createRoute({
  method: "get",
  path: "/{slug}",
  operationId: "getBloodBankBySlug",
  tags: ["Blood Banks"],
  summary: "Get blood bank details by slug",
  request: { params: slugParamSchema },
  responses: {
    200: createApiResponseSchema(
      PublicFacilityDetailSchema,
      "ব্লাড ব্যাংকের বিস্তারিত তথ্য",
    ),
    404: createErrorResponseSchema("ব্লাড ব্যাংকের তথ্য খুঁজে পাওয়া যায়নি।"),
  },
})

export const listBloodBankServicesRoute = createRoute({
  method: "get",
  path: "/{id}/services",
  operationId: "listBloodBankServices",
  tags: ["Blood Bank Services"],
  summary: "List services offered by a blood bank",
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(
      z.array(FacilityServiceItemSchema),
      "ব্লাড ব্যাংকের সেবাসমূহ",
    ),
    404: createErrorResponseSchema("ব্লাড ব্যাংকের তথ্য খুঁজে পাওয়া যায়নি।"),
  },
})

export const listBloodBankFeesRoute = createRoute({
  method: "get",
  path: "/{id}/fees",
  operationId: "listBloodBankFees",
  tags: ["Blood Bank Services"],
  summary:
    "List published blood screening and processing service fees (no blood sales)",
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(
      z.array(BloodBankServiceFeeItemSchema),
      "রক্ত স্ক্রিনিং ও প্রসেসিং ফি তালিকা",
    ),
    404: createErrorResponseSchema("ব্লাড ব্যাংকের তথ্য খুঁজে পাওয়া যায়নি।"),
  },
})

const bloodBanksRouter = new OpenAPIHono<AppContext>({ defaultHook })

bloodBanksRouter.openapi(
  listBloodBanksRoute,
  bloodBanksController.getBloodBanks,
)
bloodBanksRouter.openapi(
  getBloodBankBySlugRoute,
  bloodBanksController.getBloodBankDetail,
)
bloodBanksRouter.openapi(
  listBloodBankServicesRoute,
  bloodBanksController.getBloodBankServices,
)
bloodBanksRouter.openapi(
  listBloodBankFeesRoute,
  bloodBanksController.getBloodBankFees,
)

export default bloodBanksRouter
