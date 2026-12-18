import { sendPaginatedResponse, sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import {
  listFacilityServices,
  listPublishedFacilities,
} from "../facilities/facilities.service"
import type {
  getBloodBankBySlugRoute,
  listBloodBankFeesRoute,
  listBloodBankServicesRoute,
  listBloodBanksRoute,
} from "./blood-banks.routes"
import {
  assertPublishedBloodBankExists,
  getBloodBankBySlug,
  listBloodBankFees,
} from "./blood-banks.service"

export const getBloodBanks = catchAsyncWithDb<typeof listBloodBanksRoute>(
  async (c) => {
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
  },
)

export const getBloodBankDetail = catchAsyncWithDb<
  typeof getBloodBankBySlugRoute
>(async (c) => {
  const { slug } = c.req.valid("param")
  const data = await getBloodBankBySlug(c.get("db")!, slug)
  return sendResponse(c, {
    statusCode: 200,
    message: "ব্লাড ব্যাংকের তথ্য পাওয়া গেছে।",
    data,
  })
})

export const getBloodBankServices = catchAsyncWithDb<
  typeof listBloodBankServicesRoute
>(async (c) => {
  const { id } = c.req.valid("param")
  const db = c.get("db")!
  await assertPublishedBloodBankExists(db, id)
  const data = await listFacilityServices(db, id)
  return sendResponse(c, {
    statusCode: 200,
    message: "ব্লাড ব্যাংকের সেবাসমূহ পাওয়া গেছে।",
    data,
  })
})

export const getBloodBankFees = catchAsyncWithDb<typeof listBloodBankFeesRoute>(
  async (c) => {
    const { id } = c.req.valid("param")
    const data = await listBloodBankFees(c.get("db")!, id)
    return sendResponse(c, {
      statusCode: 200,
      message: "রক্ত স্ক্রিনিং ও প্রসেসিং ফি তালিকা পাওয়া গেছে।",
      data,
    })
  },
)
