import { sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import type { searchDirectoryRoute } from "./search.routes"
import { searchDirectory } from "./search.service"

export const searchAll = catchAsyncWithDb<typeof searchDirectoryRoute>(
  async (c) => {
    const query = c.req.valid("query")
    const items = await searchDirectory(c.get("db")!, query)
    return sendResponse(c, {
      statusCode: 200,
      message: "অনুসন্ধানের ফলাফল পাওয়া গেছে।",
      data: items,
    })
  },
)
