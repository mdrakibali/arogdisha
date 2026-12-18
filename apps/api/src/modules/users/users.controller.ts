import { StatusCodes } from "http-status-codes"

import { createDatabaseConnection } from "../../db"
import type { AppContext } from "../../types/env"
import { ApiError } from "../../utils/apiError"
import { sendResponse } from "../../utils/apiResponse"
import { catchAsync } from "../../utils/catchAsync"
import type { deleteMeRoute, getMeRoute, patchMeRoute } from "./users.routes"
import {
  deleteCurrentUserAccount,
  toMeUserDto,
  updateCurrentUserProfile,
} from "./users.service"

export const getMe = catchAsync<typeof getMeRoute, AppContext>(async (c) => {
  const user = c.get("user")
  if (!user) {
    throw ApiError.unauthorized()
  }

  return sendResponse(c, {
    statusCode: StatusCodes.OK,
    message: "প্রোফাইল তথ্য পাওয়া গেছে।",
    data: toMeUserDto(user),
  })
})

export const patchMe = catchAsync<typeof patchMeRoute, AppContext>(
  async (c) => {
    const user = c.get("user")
    if (!user) {
      throw ApiError.unauthorized()
    }

    const body = c.req.valid("json")
    const conn = await createDatabaseConnection(c.env)
    try {
      const updated = await updateCurrentUserProfile(conn.db, user.id, body)
      return sendResponse(c, {
        statusCode: StatusCodes.OK,
        message: "প্রোফাইল সফলভাবে হালনাগাদ হয়েছে।",
        data: updated,
      })
    } finally {
      await conn.close()
    }
  },
)

export const deleteMe = catchAsync<typeof deleteMeRoute, AppContext>(
  async (c) => {
    const user = c.get("user")
    if (!user) {
      throw ApiError.unauthorized()
    }

    const conn = await createDatabaseConnection(c.env)
    try {
      await deleteCurrentUserAccount(conn.db, user.id)
      return sendResponse(c, {
        statusCode: StatusCodes.OK,
        message: "অ্যাকাউন্ট সফলভাবে নিষ্ক্রিয় ও ব্যক্তিগত তথ্য মুছে ফেলা হয়েছে।",
        data: null,
      })
    } finally {
      await conn.close()
    }
  },
)

