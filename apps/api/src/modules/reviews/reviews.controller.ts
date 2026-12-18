import { sendPaginatedResponse, sendResponse } from "../../utils/apiResponse"
import { catchAsyncWithDb } from "../../utils/catchAsync"
import { createReview } from "./review-submission.service"
import type {
  deleteMyReviewRoute,
  getPublicReviewByIdRoute,
  getRatingSummaryRoute,
  listMyReviewsRoute,
  listPublicReviewsRoute,
  submitReviewRoute,
  updateMyReviewRoute,
} from "./reviews.routes"
import {
  deleteMyReview,
  getPublishedReviewById,
  getTargetRatingSummary,
  listMyReviews,
  listPublishedReviews,
  updateMyReview,
} from "./reviews.service"

export const postReview = catchAsyncWithDb<typeof submitReviewRoute>(
  async (c) => {
    const user = c.get("user")!
    const body = c.req.valid("json")
    const data = await createReview(c.get("db")!, user.id, body)
    return sendResponse(c, {
      statusCode: 201,
      message: "আপনার রিভিউ পর্যালোচনার জন্য জমা হয়েছে।",
      data,
    })
  },
)

export const getPublicReviews = catchAsyncWithDb<typeof listPublicReviewsRoute>(
  async (c) => {
    const query = c.req.valid("query")
    const result = await listPublishedReviews(c.get("db")!, query)
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "রিভিউ তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  },
)

export const getRatingSummary = catchAsyncWithDb<typeof getRatingSummaryRoute>(
  async (c) => {
    const query = c.req.valid("query")
    const data = await getTargetRatingSummary(
      c.get("db")!,
      query.targetType,
      query.targetId,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "রেটিং সারসংক্ষেপ পাওয়া গেছে।",
      data,
    })
  },
)

export const getMyReviews = catchAsyncWithDb<typeof listMyReviewsRoute>(
  async (c) => {
    const user = c.get("user")!
    const query = c.req.valid("query")
    const result = await listMyReviews(c.get("db")!, user.id, query)
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "আপনার রিভিউ তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  },
)

export const getReviewDetail = catchAsyncWithDb<
  typeof getPublicReviewByIdRoute
>(async (c) => {
  const { id } = c.req.valid("param")
  const data = await getPublishedReviewById(c.get("db")!, id)
  return sendResponse(c, {
    statusCode: 200,
    message: "রিভিউ পাওয়া গেছে।",
    data,
  })
})

export const patchMyReview = catchAsyncWithDb<typeof updateMyReviewRoute>(
  async (c) => {
    const user = c.get("user")!
    const { id } = c.req.valid("param")
    const body = c.req.valid("json")
    const data = await updateMyReview(
      c.get("db")!,
      id,
      user.id,
      user.role,
      body,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "রিভিউ হালনাগাদ হয়েছে ও পুনরায় পর্যালোচনায় পাঠানো হয়েছে।",
      data,
    })
  },
)

export const removeMyReview = catchAsyncWithDb<typeof deleteMyReviewRoute>(
  async (c) => {
    const user = c.get("user")!
    const { id } = c.req.valid("param")
    const data = await deleteMyReview(c.get("db")!, id, user.id)
    return sendResponse(c, {
      statusCode: 200,
      message: "রিভিউ মুছে ফেলা হয়েছে।",
      data,
    })
  },
)
