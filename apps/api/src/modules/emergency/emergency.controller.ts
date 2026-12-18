import { sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import type { listEmergencyContactsRoute } from "./emergency.routes"
import { listEmergencyContacts } from "./emergency.service"

export const getEmergencyContacts = catchAsyncWithDb<
  typeof listEmergencyContactsRoute
>(async (c) => {
  const query = c.req.valid("query")
  const data = await listEmergencyContacts(c.get("db")!, {
    category: query.category,
    upazilaSlug: query.upazila,
  })
  return sendResponse(c, {
    statusCode: 200,
    message: "জরুরি যোগাযোগের তালিকা পাওয়া গেছে।",
    data,
  })
})
