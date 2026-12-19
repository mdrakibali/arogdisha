import {
  MyReviewItemSchema,
  PublishedReviewItemSchema,
  RatingSummarySchema,
  ReviewSubmissionSchema,
  ReviewUpdateSchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"

import { sessionSecurity } from "../../lib/auth/auth.config"
import { requireAuth } from "../../middleware/authentication"
import { limitCommunityWrites } from "../../middleware/community-write-limit"
import { defaultHook } from "../../middleware/defaultHook"
import type { AppContext } from "../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  createPaginatedApiResponseSchema,
} from "../../utils/apiResponse"
import { uuidParamSchema } from "../../validators/common.validator"
import * as reviewsController from "./reviews.controller"
import {
  MyReviewsQuerySchema,
  PublicReviewsQuerySchema,
  RatingSummaryQuerySchema,
} from "./reviews.validation"

export const submitReviewRoute = createRoute({
  method: "post",
  path: "/",
  operationId: "submitReview",
  security: sessionSecurity,
  tags: ["Reviews"],
  summary:
    "Submit a new healthcare review (requires authentication, starts PENDING)",
  middleware: [requireAuth, limitCommunityWrites] as const,
  request: {
    body: {
      content: { "application/json": { schema: ReviewSubmissionSchema } },
    },
  },
  responses: {
    429: createErrorResponseSchema("অতিরিক্ত অনুরোধ পাঠানো হয়েছে।"),
    201: createApiResponseSchema(MyReviewItemSchema, "রিভিউ জমা হয়েছে"),
    400: createErrorResponseSchema("ভুল তথ্য প্রদান করা হয়েছে।"),
    401: createErrorResponseSchema("লগইন প্রয়োজন।"),
    409: createErrorResponseSchema("ইতিমধ্যে রিভিউ জমা দেওয়া হয়েছে।"),
  },
})

export const listPublicReviewsRoute = createRoute({
  method: "get",
  path: "/",
  operationId: "listPublicReviews",
  tags: ["Reviews"],
  summary: "List approved public reviews for a doctor, clinic, or blood bank",
  request: { query: PublicReviewsQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(
      PublishedReviewItemSchema,
      "অনুমোদিত রিভিউ তালিকা",
    ),
    404: createErrorResponseSchema("টার্গেট খুঁজে পাওয়া যায়নি।"),
  },
})

export const getRatingSummaryRoute = createRoute({
  method: "get",
  path: "/summary",
  operationId: "getRatingSummary",
  tags: ["Ratings"],
  summary: "Get approved-only rating average and distribution for a target",
  request: { query: RatingSummaryQuerySchema },
  responses: {
    200: createApiResponseSchema(RatingSummarySchema, "রেটিং সারসংক্ষেপ"),
    404: createErrorResponseSchema("টার্গেট খুঁজে পাওয়া যায়নি।"),
  },
})

export const listMyReviewsRoute = createRoute({
  method: "get",
  path: "/me",
  operationId: "listMyReviews",
  security: sessionSecurity,
  tags: ["Account Activity"],
  summary: "List current authenticated user's own reviews",
  middleware: [requireAuth] as const,
  request: { query: MyReviewsQuerySchema },
  responses: {
    200: createPaginatedApiResponseSchema(
      MyReviewItemSchema,
      "আমার রিভিউ তালিকা",
    ),
    401: createErrorResponseSchema("লগইন প্রয়োজন।"),
  },
})

export const getPublicReviewByIdRoute = createRoute({
  method: "get",
  path: "/{id}",
  operationId: "getPublicReviewById",
  tags: ["Reviews"],
  summary: "Get an approved public review by ID",
  request: { params: uuidParamSchema },
  responses: {
    200: createApiResponseSchema(PublishedReviewItemSchema, "রিভিউয়ের তথ্য"),
    404: createErrorResponseSchema("রিভিউ খুঁজে পাওয়া যায়নি।"),
  },
})

export const updateMyReviewRoute = createRoute({
  method: "patch",
  path: "/{id}",
  operationId: "updateMyReview",
  security: sessionSecurity,
  tags: ["Reviews"],
  summary: "Edit own review (resets status to PENDING for re-moderation)",
  middleware: [requireAuth, limitCommunityWrites] as const,
  request: {
    params: uuidParamSchema,
    body: {
      required: true,
      content: { "application/json": { schema: ReviewUpdateSchema } },
    },
  },
  responses: {
    429: createErrorResponseSchema("অতিরিক্ত অনুরোধ পাঠানো হয়েছে।"),
    200: createApiResponseSchema(MyReviewItemSchema, "রিভিউ হালনাগাদ হয়েছে"),
    400: createErrorResponseSchema("রিভিউর তথ্য সঠিক নয়।"),
    401: createErrorResponseSchema("লগইন প্রয়োজন।"),
    403: createErrorResponseSchema("অনুমতি নেই।"),
    404: createErrorResponseSchema("রিভিউ খুঁজে পাওয়া যায়নি।"),
  },
})

export const deleteMyReviewRoute = createRoute({
  method: "delete",
  path: "/{id}",
  operationId: "deleteMyReview",
  security: sessionSecurity,
  tags: ["Reviews"],
  summary: "Soft-delete own review",
  middleware: [requireAuth, limitCommunityWrites] as const,
  request: { params: uuidParamSchema },
  responses: {
    429: createErrorResponseSchema("অতিরিক্ত অনুরোধ পাঠানো হয়েছে।"),
    200: createApiResponseSchema(
      z.object({ id: z.string(), deleted: z.boolean() }),
      "রিভিউ মুছে ফেলা হয়েছে",
    ),
    401: createErrorResponseSchema("লগইন প্রয়োজন।"),
    403: createErrorResponseSchema("অনুমতি নেই।"),
    404: createErrorResponseSchema("রিভিউ খুঁজে পাওয়া যায়নি।"),
  },
})

const reviewsRouter = new OpenAPIHono<AppContext>({ defaultHook })

reviewsRouter.openapi(submitReviewRoute, reviewsController.postReview)
reviewsRouter.openapi(
  listPublicReviewsRoute,
  reviewsController.getPublicReviews,
)
reviewsRouter.openapi(getRatingSummaryRoute, reviewsController.getRatingSummary)
reviewsRouter.openapi(listMyReviewsRoute, reviewsController.getMyReviews)
reviewsRouter.openapi(
  getPublicReviewByIdRoute,
  reviewsController.getReviewDetail,
)
reviewsRouter.openapi(updateMyReviewRoute, reviewsController.patchMyReview)
reviewsRouter.openapi(deleteMyReviewRoute, reviewsController.removeMyReview)

export default reviewsRouter
