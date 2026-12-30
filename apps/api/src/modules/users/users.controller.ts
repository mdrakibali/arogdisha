import { ApiError } from "../../utils/apiError"
import { sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import { deleteMyAccount } from "./account-deletion.service"
import type { deleteMeRoute, getMeRoute, patchMeRoute } from "./users.routes"
import {
  listMyActiveDelegations,
  toMeUserDto,
  updateCurrentUserProfile,
} from "./users.service"

export const getMe = catchAsyncWithDb<typeof getMeRoute>(async (c) => {
  const user = c.get("user")
  const db = c.get("db")
  if (!user) throw ApiError.unauthorized()
  if (!db) throw ApiError.internal()
  return sendResponse(c, {
    statusCode: 200,
    message: "প্রোফাইল তথ্য পাওয়া গেছে।",
    data: toMeUserDto(user, await listMyActiveDelegations(db, user.id)),
  })
})

export const patchMe = catchAsyncWithDb<typeof patchMeRoute>(async (c) => {
  const user = c.get("user")
  const db = c.get("db")
  if (!user) throw ApiError.unauthorized()
  if (!db) throw ApiError.internal()

  const updated = await updateCurrentUserProfile(
    db,
    user.id,
    c.req.valid("json"),
  )
  return sendResponse(c, {
    statusCode: 200,
    message: "প্রোফাইল সফলভাবে আপডেট হয়েছে।",
    data: updated,
  })
})

export const deleteMe = catchAsyncWithDb<typeof deleteMeRoute>(async (c) => {
  const user = c.get("user")
  const db = c.get("db")
  if (!user) throw ApiError.unauthorized()
  if (!db) throw ApiError.internal()
  await deleteMyAccount(db, user.id)
  return sendResponse(c, {
    statusCode: 200,
    message: "অ্যাকাউন্ট মুছে ফেলা হয়েছে।",
    data: { done: true as const },
  })
})
