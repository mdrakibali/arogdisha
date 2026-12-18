import { sendPaginatedResponse, sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import {
  listFacilityServices,
  listPublishedFacilities,
} from "../facilities/facilities.service"
import type {
  getPharmacyBySlugRoute,
  listPharmaciesRoute,
  listPharmacyServicesRoute,
} from "./pharmacies.routes"
import {
  assertPublishedPharmacyExists,
  getPharmacyBySlug,
} from "./pharmacies.service"

export const getPharmacies = catchAsyncWithDb<typeof listPharmaciesRoute>(
  async (c) => {
    const query = c.req.valid("query")
    const result = await listPublishedFacilities(c.get("db")!, {
      facilityType: "pharmacy",
      upazilaSlug: query.upazila,
      q: query.q,
      page: query.page,
      limit: query.limit,
    })
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "ফার্মেসি তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  },
)

export const getPharmacyDetail = catchAsyncWithDb<typeof getPharmacyBySlugRoute>(
  async (c) => {
    const { slug } = c.req.valid("param")
    const data = await getPharmacyBySlug(c.get("db")!, slug)
    return sendResponse(c, {
      statusCode: 200,
      message: "ফার্মেসির তথ্য পাওয়া গেছে।",
      data,
    })
  },
)

export const getPharmacyServices = catchAsyncWithDb<
  typeof listPharmacyServicesRoute
>(async (c) => {
  const { id } = c.req.valid("param")
  const db = c.get("db")!
  await assertPublishedPharmacyExists(db, id)
  const data = await listFacilityServices(db, id)
  return sendResponse(c, {
    statusCode: 200,
    message: "ফার্মেসির সেবাসমূহ পাওয়া গেছে।",
    data,
  })
})
