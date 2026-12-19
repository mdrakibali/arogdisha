import { sendPaginatedResponse, sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import { listPublishedDoctors } from "../doctors/doctors.service"
import type {
  getHospitalContactsRoute,
  getHospitalDepartmentsRoute,
  getHospitalDoctorsRoute,
  getHospitalFeesRoute,
  getHospitalRoute,
  getHospitalServicesRoute,
} from "./hospital.routes"
import {
  getPrimaryHospital,
  getPrimaryHospitalRecord,
  listHospitalContacts,
  listHospitalDepartments,
  listHospitalFees,
  listHospitalServices,
} from "./hospital.service"

export const getHospital = catchAsyncWithDb<typeof getHospitalRoute>(
  async (c) => {
    const data = await getPrimaryHospital(c.get("db")!)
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
  const data = await listHospitalDepartments(c.get("db")!)
  return sendResponse(c, {
    statusCode: 200,
    message: "বিভাগ তালিকা পাওয়া গেছে।",
    data,
  })
})

export const getHospitalServices = catchAsyncWithDb<
  typeof getHospitalServicesRoute
>(async (c) => {
  const data = await listHospitalServices(c.get("db")!)
  return sendResponse(c, {
    statusCode: 200,
    message: "সেবা তালিকা পাওয়া গেছে।",
    data,
  })
})

export const getHospitalFees = catchAsyncWithDb<typeof getHospitalFeesRoute>(
  async (c) => {
    const data = await listHospitalFees(c.get("db")!)
    return sendResponse(c, {
      statusCode: 200,
      message: "সরকারি ফি তালিকা পাওয়া গেছে।",
      data,
    })
  },
)

export const getHospitalDoctors = catchAsyncWithDb<
  typeof getHospitalDoctorsRoute
>(async (c) => {
  const db = c.get("db")!
  const hospital = await getPrimaryHospitalRecord(db)
  const result = await listPublishedDoctors(db, {
    ...c.req.valid("query"),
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
  const data = await listHospitalContacts(c.get("db")!)
  return sendResponse(c, {
    statusCode: 200,
    message: "যোগাযোগ তথ্য পাওয়া গেছে।",
    data,
  })
})
