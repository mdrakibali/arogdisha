import { sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import type { listSpecialtiesRoute } from "./specialties.routes"
import { listSpecialties } from "./specialties.service"

export const getSpecialties = catchAsyncWithDb<typeof listSpecialtiesRoute>(
  async (c) => {
    const items = await listSpecialties(c.get("db")!)
    return sendResponse(c, {
      statusCode: 200,
      message: "বিশেষজ্ঞতার তালিকা পাওয়া গেছে।",
      data: items,
    })
  },
)
