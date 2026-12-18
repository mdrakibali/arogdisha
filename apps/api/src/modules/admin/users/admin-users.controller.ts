import { sendPaginatedResponse, sendResponse } from "../../../utils/apiResponse"
import { catchAsyncWithDb } from "../../../utils/catchAsync"
import type {
  getAdminUserRoute,
  listAdminUsersRoute,
  patchAdminUserRoleRoute,
  patchAdminUserStatusRoute,
} from "./admin-users.routes"
import {
  getAdminUserById,
  listAdminUsers,
  updateAdminUserRole,
  updateAdminUserStatus,
} from "./admin-users.service"

export const getUsers = catchAsyncWithDb<typeof listAdminUsersRoute>(
  async (c) => {
    const query = c.req.valid("query")
    const result = await listAdminUsers(c.get("db")!, query)
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "ব্যবহারকারী তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  },
)

export const getUserDetail = catchAsyncWithDb<typeof getAdminUserRoute>(
  async (c) => {
    const { id } = c.req.valid("param")
    const data = await getAdminUserById(c.get("db")!, id)
    return sendResponse(c, {
      statusCode: 200,
      message: "ব্যবহারকারীর তথ্য পাওয়া গেছে।",
      data,
    })
  },
)

export const patchUserStatus = catchAsyncWithDb<
  typeof patchAdminUserStatusRoute
>(async (c) => {
  const actor = c.get("user")!
  const { id } = c.req.valid("param")
  const body = c.req.valid("json")
  const data = await updateAdminUserStatus(c.get("db")!, {
    targetUserId: id,
    actorUserId: actor.id,
    status: body.status,
    reason: body.reason,
  })
  return sendResponse(c, {
    statusCode: 200,
    message: "ব্যবহারকারীর অ্যাকাউন্ট অবস্থা হালনাগাদ হয়েছে।",
    data,
  })
})

export const patchUserRole = catchAsyncWithDb<typeof patchAdminUserRoleRoute>(
  async (c) => {
    const actor = c.get("user")!
    const { id } = c.req.valid("param")
    const body = c.req.valid("json")
    const data = await updateAdminUserRole(c.get("db")!, {
      targetUserId: id,
      actorUserId: actor.id,
      role: body.role,
      reason: body.reason,
    })
    return sendResponse(c, {
      statusCode: 200,
      message: "ব্যবহারকারীর রোল হালনাগাদ হয়েছে।",
      data,
    })
  },
)
