import {
  BloodBankServiceFeeItemSchema,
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
  assertPublishedBloodBankExists,
  getBloodBankBySlug,
  listBloodBankFees,
} from "./blood-banks.service"

const bloodBanksRouter = new OpenAPIHono<AppContext>({ defaultHook })

const listBloodBanksQuerySchema = z.object({
  upazila: ThakurgaonUpazilaSlugSchema.optional(),
  q: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

const listBloodBanksRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listBloodBanks",
  tags: ["Blood Banks"],
  summary: "List published blood banks in Thakurgaon",
  request: { query: listBloodBanksQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(z.unknown(), "ব্লাড ব্যাংক তালিকা"),
  },
})

const getBloodBankBySlugRoute = createRoute({
  method: "get",
  path: "/{slug}",
  operationId: "getBloodBankBySlug",
  tags: ["Blood Banks"],
  summary: "Get blood bank details by slug",
  request: { params: slugParamSchema },
  responses: {
    200: createApiResponseSchema(z.unknown(), "ব্লাড ব্যাংকের বিস্তারিত তথ্য"),
    404: createErrorResponseSchema("ব্লাড ব্যাংকের তথ্য খুঁজে পাওয়া যায়নি।"),
  },
})

const listBloodBankServicesRoute = createRoute({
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

const listBloodBankFeesRoute = createRoute({
  method: "get",
  path: "/{id}/fees",
  operationId: "listBloodBankFees",
  tags: ["Blood Bank Services"],
  summary: "List published blood screening and processing service fees (no blood sales)",
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(
      z.array(BloodBankServiceFeeItemSchema),
      "রক্ত স্ক্রিনিং ও প্রসেসিং ফি তালিকা",
    ),
    404: createErrorResponseSchema("ব্লাড ব্যাংকের তথ্য খুঁজে পাওয়া যায়নি।"),
  },
})

bloodBanksRouter.openapi(
  listBloodBanksRoute,
  catchAsyncWithDb<typeof listBloodBanksRoute>(async (c) => {
    const query = c.req.valid("query")
    const result = await listPublishedFacilities(c.get("db")!, {
      facilityType: "blood_bank",
      upazilaSlug: query.upazila,
      q: query.q,
      page: query.page,
      limit: query.limit,
    })
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "ব্লাড ব্যাংক তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  }),
)

bloodBanksRouter.openapi(
  getBloodBankBySlugRoute,
  catchAsyncWithDb<typeof getBloodBankBySlugRoute>(async (c) => {
    const { slug } = c.req.valid("param")
    const data = await getBloodBankBySlug(c.get("db")!, slug)
    return sendResponse(c, {
      statusCode: 200,
      message: "ব্লাড ব্যাংকের তথ্য পাওয়া গেছে।",
      data,
    })
  }),
)

bloodBanksRouter.openapi(
  listBloodBankServicesRoute,
  catchAsyncWithDb<typeof listBloodBankServicesRoute>(async (c) => {
    const { id } = c.req.valid("param")
    const db = c.get("db")!
    await assertPublishedBloodBankExists(db, id)
    const data = await listFacilityServices(db, id)
    return sendResponse(c, {
      statusCode: 200,
      message: "ব্লাড ব্যাংকের সেবাসমূহ পাওয়া গেছে।",
      data,
    })
  }),
)

bloodBanksRouter.openapi(
  listBloodBankFeesRoute,
  catchAsyncWithDb<typeof listBloodBankFeesRoute>(async (c) => {
    const { id } = c.req.valid("param")
    const data = await listBloodBankFees(c.get("db")!, id)
    return sendResponse(c, {
      statusCode: 200,
      message: "রক্ত স্ক্রিনিং ও প্রসেসিং ফি তালিকা পাওয়া গেছে।",
      data,
    })
  }),
)

export default bloodBanksRouter
