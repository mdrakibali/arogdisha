import { sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import type { listUpazilasRoute } from "./geography.routes"
import { listThakurgaonUpazilas } from "./geography.service"

export const listUpazilas = catchAsyncWithDb<typeof listUpazilasRoute>(
  async (c) => {
    const items = await listThakurgaonUpazilas(c.get("db")!)
    return sendResponse(c, {
      statusCode: 200,
      message: "উপজেলা তালিকা পাওয়া গেছে।",
      data: items,
    })
  },
)
