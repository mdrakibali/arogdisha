import { sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import type { getHomeSummaryRoute } from "./home.routes"
import { getHomeSummary } from "./home.service"

export const fetchHomeSummary = catchAsyncWithDb<typeof getHomeSummaryRoute>(
  async (c) => {
    const data = await getHomeSummary(c.get("db")!)
    return sendResponse(c, {
      statusCode: 200,
      message: "হোমপেজ তথ্য পাওয়া গেছে।",
      data,
    })
  },
)
