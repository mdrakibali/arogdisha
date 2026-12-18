import type { RouteHandler } from "@hono/zod-openapi"

import type { AppContext } from "../../types/env"
import { ApiError } from "../../utils/apiError"
import { sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import type { getMeRoute, patchMeRoute } from "./users.routes"
import { toMeUserDto, updateCurrentUserProfile } from "./users.service"

export const getMe: RouteHandler<typeof getMeRoute, AppContext> = (c) => {
  const user = c.get("user")
  if (!user) throw ApiError.unauthorized()
  return sendResponse(c, {
    statusCode: 200,
    message: "প্রোফাইল তথ্য পাওয়া গেছে।",
    data: toMeUserDto(user),
  })
}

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
    message: "প্রোফাইল সফলভাবে হালনাগাদ হয়েছে।",
    data: updated,
  })
})
