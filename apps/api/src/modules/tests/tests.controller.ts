import { sendPaginatedResponse, sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import type {
  getTestBySlugRoute,
  listTestFacilitiesRoute,
  listTestPricesRoute,
  listTestsRoute,
} from "./tests.routes"
import {
  getMedicalTestBySlug,
  listMedicalTests,
  listTestPricesByTestId,
} from "./tests.service"

export const getTests = catchAsyncWithDb<typeof listTestsRoute>(async (c) => {
  const query = c.req.valid("query")
  const result = await listMedicalTests(c.get("db")!, query)
  return sendPaginatedResponse(c, {
    statusCode: 200,
    message: "মেডিকেল টেস্ট তালিকা পাওয়া গেছে।",
    data: result.items,
    meta: result.meta,
  })
})

export const getTestDetail = catchAsyncWithDb<typeof getTestBySlugRoute>(
  async (c) => {
    const { slug } = c.req.valid("param")
    const data = await getMedicalTestBySlug(c.get("db")!, slug)
    return sendResponse(c, {
      statusCode: 200,
      message: "টেস্টের তথ্য পাওয়া গেছে।",
      data,
    })
  },
)

export const getTestPrices = catchAsyncWithDb<typeof listTestPricesRoute>(
  async (c) => {
    const { id } = c.req.valid("param")
    const query = c.req.valid("query")
    const result = await listTestPricesByTestId(c.get("db")!, id, query)
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "পরীক্ষার মূল্য তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  },
)

export const getTestFacilities = catchAsyncWithDb<
  typeof listTestFacilitiesRoute
>(async (c) => {
  const { id } = c.req.valid("param")
  const query = c.req.valid("query")
  const result = await listTestPricesByTestId(c.get("db")!, id, query)
  return sendPaginatedResponse(c, {
    statusCode: 200,
    message: "প্রতিষ্ঠান তালিকা পাওয়া গেছে।",
    data: result.items,
    meta: result.meta,
  })
})
