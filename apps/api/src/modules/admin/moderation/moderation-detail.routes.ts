import {
  AdminContributionQueueItemSchema,
  AdminReviewQueueItemSchema,
} from "@arogdisha/contracts"
import { createRoute, OpenAPIHono } from "@hono/zod-openapi"

import { sessionSecurity } from "../../../lib/auth/auth.config"
import { defaultHook } from "../../../middleware/defaultHook"
import type { AppContext } from "../../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  sendResponse,
} from "../../../utils/apiResponse"
import { catchAsyncWithDb } from "../../../utils/catchAsync"
import { uuidParamSchema } from "../../../validators/common.validator"
import {
  getModerationContribution,
  getModerationReview,
} from "./moderation-queue.service"

const tags = ["Moderation"]
const description =
  "Requires a global moderator or administrator, or an active moderator delegation matching the record's upazila and category."
const errors = {
  400: createErrorResponseSchema("আইডি সঠিক নয়।"),
  401: createErrorResponseSchema("লগইন প্রয়োজন।"),
  403: createErrorResponseSchema("মডারেশনের অনুমতি নেই।"),
  404: createErrorResponseSchema("রেকর্ড খুঁজে পাওয়া যায়নি।"),
}

const reviewDetail = createRoute({
  method: "get",
  path: "/reviews/{id}",
  operationId: "getAdminReview",
  security: sessionSecurity,
  tags,
  description,
  request: { params: uuidParamSchema },
  responses: {
    ...errors,
    200: createApiResponseSchema(AdminReviewQueueItemSchema),
  },
})

const contributionDetail = createRoute({
  method: "get",
  path: "/contributions/{id}",
  operationId: "getAdminContribution",
  security: sessionSecurity,
  tags,
  description,
  request: { params: uuidParamSchema },
  responses: {
    ...errors,
    200: createApiResponseSchema(AdminContributionQueueItemSchema),
  },
})

const moderationDetailRouter = new OpenAPIHono<AppContext>({ defaultHook })
moderationDetailRouter.openapi(
  reviewDetail,
  catchAsyncWithDb<typeof reviewDetail>(async (c) => {
    const { id } = c.req.valid("param")
    const data = await getModerationReview(c.get("db")!, c.get("user")!, id)
    return sendResponse(c, {
      statusCode: 200,
      message: "রিভিউ পাওয়া গেছে।",
      data,
    })
  }),
)
moderationDetailRouter.openapi(
  contributionDetail,
  catchAsyncWithDb<typeof contributionDetail>(async (c) => {
    const { id } = c.req.valid("param")
    const data = await getModerationContribution(
      c.get("db")!,
      c.get("user")!,
      id,
    )
    return sendResponse(c, {
      statusCode: 200,
      message: "অবদান পাওয়া গেছে।",
      data,
    })
  }),
)

export default moderationDetailRouter
