import { sendPaginatedResponse, sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import { createContribution } from "./contribution-submission.service"
import type {
  getMyContributionByIdRoute,
  listMyContributionsRoute,
  submitContributionRoute,
  updateMyContributionRoute,
  withdrawMyContributionRoute,
} from "./contributions.routes"
import {
  getMyContributionById,
  listMyContributions,
  updateMyContribution,
  withdrawMyContribution,
} from "./contributions.service"

export const postContribution = catchAsyncWithDb<
  typeof submitContributionRoute
>(async (c) => {
  const user = c.get("user")!
  const body = c.req.valid("json")
  const data = await createContribution(c.get("db")!, user.id, body)
  return sendResponse(c, {
    statusCode: 201,
    message: "আপনার প্রস্তাবিত তথ্য পর্যালোচনার জন্য জমা হয়েছে।",
    data,
  })
})

export const getMyContributions = catchAsyncWithDb<
  typeof listMyContributionsRoute
>(async (c) => {
  const user = c.get("user")!
  const query = c.req.valid("query")
  const result = await listMyContributions(c.get("db")!, user.id, query)
  return sendPaginatedResponse(c, {
    statusCode: 200,
    message: "আপনার অবদানের তালিকা পাওয়া গেছে।",
    data: result.items,
    meta: result.meta,
  })
})

export const getMyContributionDetail = catchAsyncWithDb<
  typeof getMyContributionByIdRoute
>(async (c) => {
  const user = c.get("user")!
  const { id } = c.req.valid("param")
  const data = await getMyContributionById(c.get("db")!, id, user.id, user.role)
  return sendResponse(c, {
    statusCode: 200,
    message: "অবদানের তথ্য পাওয়া গেছে।",
    data,
  })
})

export const patchMyContribution = catchAsyncWithDb<
  typeof updateMyContributionRoute
>(async (c) => {
  const user = c.get("user")!
  const { id } = c.req.valid("param")
  const body = c.req.valid("json")
  const data = await updateMyContribution(
    c.get("db")!,
    id,
    user.id,
    user.role,
    body,
  )
  return sendResponse(c, {
    statusCode: 200,
    message: "অবদানের তথ্য হালনাগাদ হয়েছে।",
    data,
  })
})

export const postWithdrawContribution = catchAsyncWithDb<
  typeof withdrawMyContributionRoute
>(async (c) => {
  const user = c.get("user")!
  const { id } = c.req.valid("param")
  const data = await withdrawMyContribution(
    c.get("db")!,
    id,
    user.id,
    user.role,
  )
  return sendResponse(c, {
    statusCode: 200,
    message: "অবদান প্রত্যাহার করা হয়েছে।",
    data,
  })
})
