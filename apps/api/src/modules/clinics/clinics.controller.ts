import { sendPaginatedResponse, sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import { listPublishedDoctors } from "../doctors/doctors.service"
import {
  listFacilityServices,
  listPublishedFacilities,
} from "../facilities/facilities.service"
import type {
  getClinicBySlugRoute,
  listClinicChambersRoute,
  listClinicDoctorsRoute,
  listClinicServicesRoute,
  listClinicTestsRoute,
  listClinicsRoute,
} from "./clinics.routes"
import {
  assertPublishedClinicExists,
  getClinicBySlug,
  listClinicChambers,
  listClinicTestPrices,
} from "./clinics.service"

export const getClinics = catchAsyncWithDb<typeof listClinicsRoute>(
  async (c) => {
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
  },
)

export const getClinicDetail = catchAsyncWithDb<typeof getClinicBySlugRoute>(
  async (c) => {
    const { slug } = c.req.valid("param")
    const data = await getClinicBySlug(c.get("db")!, slug)
    return sendResponse(c, {
      statusCode: 200,
      message: "প্রতিষ্ঠানের তথ্য পাওয়া গেছে।",
      data,
    })
  },
)

export const getClinicDoctors = catchAsyncWithDb<typeof listClinicDoctorsRoute>(
  async (c) => {
    const { id } = c.req.valid("param")
    const db = c.get("db")!
    await assertPublishedClinicExists(db, id)
    const result = await listPublishedDoctors(db, {
      ...c.req.valid("query"),
      facilityId: id,
    })
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "প্রতিষ্ঠানের ডাক্তার তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  },
)

export const getClinicChambers = catchAsyncWithDb<
  typeof listClinicChambersRoute
>(async (c) => {
  const { id } = c.req.valid("param")
  const data = await listClinicChambers(c.get("db")!, id)
  return sendResponse(c, {
    statusCode: 200,
    message: "চেম্বার তালিকা পাওয়া গেছে।",
    data,
  })
})

export const getClinicServices = catchAsyncWithDb<
  typeof listClinicServicesRoute
>(async (c) => {
  const { id } = c.req.valid("param")
  const db = c.get("db")!
  await assertPublishedClinicExists(db, id)
  const data = await listFacilityServices(db, id)
  return sendResponse(c, {
    statusCode: 200,
    message: "সেবা তালিকা পাওয়া গেছে।",
    data,
  })
})

export const getClinicTests = catchAsyncWithDb<typeof listClinicTestsRoute>(
  async (c) => {
    const { id } = c.req.valid("param")
    const data = await listClinicTestPrices(c.get("db")!, id)
    return sendResponse(c, {
      statusCode: 200,
      message: "পরীক্ষার মূল্য তালিকা পাওয়া গেছে।",
      data,
    })
  },
)
