import { sendPaginatedResponse, sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import { listFacilityTestPrices } from "../clinics/clinics.service"
import { listPublishedDoctors } from "../doctors/doctors.service"
import { listPublishedFacilities } from "../facilities/facilities.service"
import type {
  getHospitalContactsRoute,
  getHospitalDepartmentsRoute,
  getHospitalDoctorsRoute,
  getHospitalFeesRoute,
  getHospitalRoute,
  getHospitalServicesRoute,
  getHospitalTestsRoute,
  listHospitalsRoute,
} from "./hospital.routes"
import {
  getHospitalProfile,
  getHospitalRecord,
  listHospitalContacts,
  listHospitalDepartments,
  listHospitalFees,
  listHospitalServices,
} from "./hospital.service"

export const getHospital = catchAsyncWithDb<typeof getHospitalRoute>(
  async (c) => {
    const data = await getHospitalProfile(
      c.get("db")!,
      c.req.valid("query").slug,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "হাসপাতালের তথ্য পাওয়া গেছে।",
      data,
    })
  },
)

export const getHospitalDepartments = catchAsyncWithDb<
  typeof getHospitalDepartmentsRoute
>(async (c) => {
  const data = await listHospitalDepartments(
    c.get("db")!,
    c.req.valid("query").slug,
  )
  return sendResponse(c, {
    statusCode: 200,
    message: "বিভাগ তালিকা পাওয়া গেছে।",
    data,
  })
})

export const getHospitalServices = catchAsyncWithDb<
  typeof getHospitalServicesRoute
>(async (c) => {
  const data = await listHospitalServices(
    c.get("db")!,
    c.req.valid("query").slug,
  )
  return sendResponse(c, {
    statusCode: 200,
    message: "সেবা তালিকা পাওয়া গেছে।",
    data,
  })
})

export const getHospitalFees = catchAsyncWithDb<typeof getHospitalFeesRoute>(
  async (c) => {
    const data = await listHospitalFees(c.get("db")!, c.req.valid("query").slug)
    return sendResponse(c, {
      statusCode: 200,
      message: "সরকারি ফি তালিকা পাওয়া গেছে।",
      data,
    })
  },
)

export const getHospitalTests = catchAsyncWithDb<typeof getHospitalTestsRoute>(
  async (c) => {
    const db = c.get("db")!
    const hospital = await getHospitalRecord(db, c.req.valid("query").slug)
    return sendResponse(c, {
      statusCode: 200,
      message: "হাসপাতালের পরীক্ষার মূল্য পাওয়া গেছে।",
      data: await listFacilityTestPrices(db, hospital.id),
    })
  },
)

export const getHospitalDoctors = catchAsyncWithDb<
  typeof getHospitalDoctorsRoute
>(async (c) => {
  const db = c.get("db")!
  const { slug, ...pagination } = c.req.valid("query")
  const hospital = await getHospitalRecord(db, slug)
  const result = await listPublishedDoctors(db, {
    ...pagination,
    facilityId: hospital.id,
  })
  return sendPaginatedResponse(c, {
    statusCode: 200,
    message: "হাসপাতালের ডাক্তার তালিকা পাওয়া গেছে।",
    data: result.items,
    meta: result.meta,
  })
})

export const getHospitalContacts = catchAsyncWithDb<
  typeof getHospitalContactsRoute
>(async (c) => {
  const data = await listHospitalContacts(
    c.get("db")!,
    c.req.valid("query").slug,
  )
  return sendResponse(c, {
    statusCode: 200,
    message: "যোগাযোগ তথ্য পাওয়া গেছে।",
    data,
  })
})

export const listHospitals = catchAsyncWithDb<typeof listHospitalsRoute>(
  async (c) => {
    const query = c.req.valid("query")
    const result = await listPublishedFacilities(c.get("db")!, {
      facilityType: "hospital",
      q: query.q,
      upazilaSlug: query.upazila,
      page: query.page,
      limit: query.limit,
    })
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "হাসপাতালের তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  },
)
