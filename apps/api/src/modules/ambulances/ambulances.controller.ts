import { sendPaginatedResponse, sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import type {
  getAmbulanceBySlugRoute,
  listAmbulanceFaresRoute,
  listAmbulancesRoute,
} from "./ambulances.routes"
import {
  getAmbulanceFaresById,
  getPublishedAmbulanceBySlug,
  listPublishedAmbulances,
} from "./ambulances.service"

export const getAmbulances = catchAsyncWithDb<typeof listAmbulancesRoute>(
  async (c) => {
    const query = c.req.valid("query")
    const result = await listPublishedAmbulances(c.get("db")!, query)
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "অ্যাম্বুলেন্স তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  },
)

export const getAmbulanceDetail = catchAsyncWithDb<
  typeof getAmbulanceBySlugRoute
>(async (c) => {
  const { slug } = c.req.valid("param")
  const data = await getPublishedAmbulanceBySlug(c.get("db")!, slug)
  return sendResponse(c, {
    statusCode: 200,
    message: "অ্যাম্বুলেন্সের তথ্য পাওয়া গেছে।",
    data,
  })
})

export const getAmbulanceFares = catchAsyncWithDb<
  typeof listAmbulanceFaresRoute
>(async (c) => {
  const { id } = c.req.valid("param")
  const data = await getAmbulanceFaresById(c.get("db")!, id)
  return sendResponse(c, {
    statusCode: 200,
    message: "অ্যাম্বুলেন্স ভাড়ার তথ্য পাওয়া গেছে।",
    data,
  })
})
