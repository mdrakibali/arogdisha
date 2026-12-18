import { sendResponse } from "../../../utils/apiResponse"
import { catchAsyncWithDb } from "../../../utils/catchAsync"
import type { getAdminDashboardRoute } from "./admin-dashboard.routes"
import { getAdminDashboardSummary } from "./admin-dashboard.service"

export const getDashboard = catchAsyncWithDb<typeof getAdminDashboardRoute>(
  async (c) => {
    const user = c.get("user")!
    const data = await getAdminDashboardSummary(c.get("db")!, user.role)
    return sendResponse(c, {
      statusCode: 200,
      message: "অ্যাডমিন ড্যাশবোর্ড তথ্য পাওয়া গেছে।",
      data,
    })
  },
)
