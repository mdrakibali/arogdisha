import { sendPaginatedResponse, sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import type {
  donorContactRoute,
  listDonorsRoute,
  myDonorRoute,
  removeMyDonorRoute,
  saveMyDonorRoute,
} from "./blood-donors.routes"
import {
  getMyDonorProfile,
  listBloodDonors,
  openDonorContact,
  removeMyDonorProfile,
  saveMyDonorProfile,
} from "./blood-donors.service"

export const getDonors = catchAsyncWithDb<typeof listDonorsRoute>(async (c) => {
  const result = await listBloodDonors(c.get("db")!, c.req.valid("query"))
  return sendPaginatedResponse(c, {
    statusCode: 200,
    message: "রক্তদাতাদের তালিকা পাওয়া গেছে।",
    data: result.items,
    meta: result.meta,
  })
})

export const getMine = catchAsyncWithDb<typeof myDonorRoute>(async (c) =>
  sendResponse(c, {
    statusCode: 200,
    message: "রক্তদাতা প্রোফাইল পাওয়া গেছে।",
    data: await getMyDonorProfile(c.get("db")!, c.get("user")!.id),
  }),
)

export const putMine = catchAsyncWithDb<typeof saveMyDonorRoute>(async (c) => {
  const userId = c.get("user")!.id
  await saveMyDonorProfile(c.get("db")!, userId, c.req.valid("json"))
  return sendResponse(c, {
    statusCode: 200,
    message: "ধন্যবাদ! আপনি এখন রক্তদাতার তালিকায় আছেন।",
    data: await getMyDonorProfile(c.get("db")!, userId),
  })
})

export const deleteMine = catchAsyncWithDb<typeof removeMyDonorRoute>(
  async (c) => {
    await removeMyDonorProfile(c.get("db")!, c.get("user")!.id)
    return sendResponse(c, {
      statusCode: 200,
      message: "তালিকা থেকে আপনার তথ্য মুছে ফেলা হয়েছে।",
      data: null,
    })
  },
)

export const postContact = catchAsyncWithDb<typeof donorContactRoute>(
  async (c) =>
    sendResponse(c, {
      statusCode: 200,
      message: "ফোন করার সময় ভদ্রভাবে কথা বলুন। রক্তের জন্য টাকা দেবেন না।",
      data: await openDonorContact(
        c.get("db")!,
        c.get("user")?.id ?? null,
        c.req.valid("param").id,
      ),
    }),
)
