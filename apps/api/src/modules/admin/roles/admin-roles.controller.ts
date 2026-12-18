import { sendResponse } from "../../../utils/apiResponse"
import { catchAsyncWithDb } from "../../../utils/catchAsync"
import type {
  createRoleDelegationRoute,
  listRoleDelegationsRoute,
  revokeRoleDelegationRoute,
} from "./admin-roles.routes"
import {
  createRoleDelegation,
  listRoleDelegations,
  revokeRoleDelegation,
} from "./admin-roles.service"

export const getDelegations = catchAsyncWithDb<typeof listRoleDelegationsRoute>(
  async (c) => {
    const data = await listRoleDelegations(c.get("db")!)
    return sendResponse(c, {
      statusCode: 200,
      message: "ডেলিগেশন তালিকা পাওয়া গেছে।",
      data,
    })
  },
)

export const postDelegation = catchAsyncWithDb<
  typeof createRoleDelegationRoute
>(async (c) => {
  const actor = c.get("user")!
  const body = c.req.valid("json")
  const data = await createRoleDelegation(c.get("db")!, actor.id, body)
  return sendResponse(c, {
    statusCode: 201,
    message: "দায়িত্ব ডেলিগেশন সম্পন্ন হয়েছে।",
    data,
  })
})

export const deleteDelegation = catchAsyncWithDb<
  typeof revokeRoleDelegationRoute
>(async (c) => {
  const actor = c.get("user")!
  const { id } = c.req.valid("param")
  const data = await revokeRoleDelegation(c.get("db")!, id, actor.id)
  return sendResponse(c, {
    statusCode: 200,
    message: "ডেলিগেশন বাতিল করা হয়েছে।",
    data,
  })
})
