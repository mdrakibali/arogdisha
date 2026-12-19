import { sendPaginatedResponse, sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import type {
  getDoctorBySlugRoute,
  getDoctorChambersRoute,
  listDoctorsRoute,
} from "./doctors.routes"
import {
  getPublishedDoctorBySlug,
  listPublishedDoctorChambers,
  listPublishedDoctors,
} from "./doctors.service"

export const getDoctors = catchAsyncWithDb<typeof listDoctorsRoute>(
  async (c) => {
    const query = c.req.valid("query")
    const result = await listPublishedDoctors(c.get("db")!, query)
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "ডাক্তার তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  },
)

export const getDoctorDetail = catchAsyncWithDb<typeof getDoctorBySlugRoute>(
  async (c) => {
    const { slug } = c.req.valid("param")
    const data = await getPublishedDoctorBySlug(c.get("db")!, slug)
    return sendResponse(c, {
      statusCode: 200,
      message: "ডাক্তারের বিস্তারিত তথ্য পাওয়া গেছে।",
      data,
    })
  },
)

export const getDoctorChambers = catchAsyncWithDb<
  typeof getDoctorChambersRoute
>(async (c) => {
  const { id } = c.req.valid("param")
  const data = await listPublishedDoctorChambers(c.get("db")!, id)
  return sendResponse(c, {
    statusCode: 200,
    message: "চেম্বার তালিকা পাওয়া গেছে।",
    data,
  })
})
