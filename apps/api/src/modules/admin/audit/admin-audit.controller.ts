import { sendPaginatedResponse } from "../../../utils/apiResponse"
import { catchAsyncWithDb } from "../../../utils/catchAsync"
import type { listAuditEventsRoute } from "./admin-audit.routes"
import { listAdminAuditEvents } from "./admin-audit.service"

export const getAuditEvents = catchAsyncWithDb<typeof listAuditEventsRoute>(
  async (c) => {
    const query = c.req.valid("query")
    const result = await listAdminAuditEvents(c.get("db")!, query)
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "অডিট লগ পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  },
)
