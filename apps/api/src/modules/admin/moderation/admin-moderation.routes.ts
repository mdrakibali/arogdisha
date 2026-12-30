import {
  AdminContributionQueueItemSchema,
  AdminReviewQueueItemSchema,
  ContributionApprovalInputSchema,
  ContributionDecisionInputSchema,
  AdminContributionQueueQuerySchema,
  ContributionSummarySchema,
  ReviewApprovalInputSchema,
  ReviewDecisionInputSchema,
  ReviewDecisionResultSchema,
  AdminReviewQueueQuerySchema,
} from "@arogdisha/contracts"
import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi"

import { sessionSecurity } from "../../../lib/auth/auth.config"
import { defaultHook } from "../../../middleware/defaultHook"
import type { AppContext } from "../../../types/env"
import {
  createApiResponseSchema,
  createErrorResponseSchema,
  createPaginatedApiResponseSchema,
  sendPaginatedResponse,
  sendResponse,
} from "../../../utils/apiResponse"
import { catchAsyncWithDb } from "../../../utils/catchAsync"
import { uuidParamSchema } from "../../../validators/common.validator"
import { undoUnattended } from "../../contributions/unattended-publish.service"
import {
  moderateContribution,
  moderateReview,
} from "./moderation-decisions.service"
import { listContributions, listReviews } from "./moderation-queue.service"
import moderationDetailRouter from "./moderation-detail.routes"

const description = "Requires an administrator."
const errors = {
  400: createErrorResponseSchema("প্রদত্ত তথ্য সঠিক নয়।"),
  401: createErrorResponseSchema("লগইন প্রয়োজন।"),
  403: createErrorResponseSchema("মডারেশনের অনুমতি নেই।"),
}
const decisionErrors = {
  ...errors,
  404: createErrorResponseSchema("রেকর্ড খুঁজে পাওয়া যায়নি।"),
  409: createErrorResponseSchema("সংস্করণ দ্বন্দ্ব বা অবৈধ অবস্থা।"),
}

const listReviewsRoute = createRoute({
  method: "get",
  path: "/reviews",
  operationId: "listAdminReviews",
  security: sessionSecurity,
  tags: ["Moderation"],
  description,
  request: {
    query: AdminReviewQueueQuerySchema,
  },
  responses: {
    ...errors,
    200: createPaginatedApiResponseSchema(AdminReviewQueueItemSchema),
  },
})

const listContributionsRoute = createRoute({
  method: "get",
  path: "/contributions",
  operationId: "listAdminContributions",
  security: sessionSecurity,
  tags: ["Moderation"],
  description,
  request: {
    query: AdminContributionQueueQuerySchema,
  },
  responses: {
    ...errors,
    200: createPaginatedApiResponseSchema(AdminContributionQueueItemSchema),
  },
})

function decisionRoute<
  Path extends string,
  Schema extends z.ZodType,
  Result extends z.ZodType,
>(path: Path, operationId: string, input: Schema, result: Result) {
  return createRoute({
    method: "post",
    path,
    operationId,
    tags: ["Moderation"],
    description,
    request: {
      params: uuidParamSchema,
      body: {
        required: true,
        content: { "application/json": { schema: input } },
      },
    },
    responses: { ...decisionErrors, 200: createApiResponseSchema(result) },
  })
}

const approveReviewRoute = decisionRoute(
  "/reviews/{id}/approve",
  "approveAdminReview",
  ReviewApprovalInputSchema,
  ReviewDecisionResultSchema,
)
const rejectReviewRoute = decisionRoute(
  "/reviews/{id}/reject",
  "rejectAdminReview",
  ReviewDecisionInputSchema,
  ReviewDecisionResultSchema,
)
const approveContributionRoute = decisionRoute(
  "/contributions/{id}/approve",
  "approveAdminContribution",
  ContributionApprovalInputSchema,
  ContributionSummarySchema,
)
const rejectContributionRoute = decisionRoute(
  "/contributions/{id}/reject",
  "rejectAdminContribution",
  ContributionDecisionInputSchema,
  ContributionSummarySchema,
)
const requestRevisionRoute = decisionRoute(
  "/contributions/{id}/request-revision",
  "requestAdminContributionRevision",
  ContributionDecisionInputSchema,
  ContributionSummarySchema,
)

const undoContributionRoute = createRoute({
  method: "post",
  path: "/contributions/{id}/undo",
  operationId: "undoAdminContribution",
  security: sessionSecurity,
  tags: ["Moderation"],
  summary: "Put back what a change published without an admin replaced",
  description,
  request: { params: uuidParamSchema },
  responses: {
    ...decisionErrors,
    200: createApiResponseSchema(ContributionSummarySchema),
  },
})

const adminModerationRouter = new OpenAPIHono<AppContext>({ defaultHook })
adminModerationRouter.openapi(
  listReviewsRoute,
  catchAsyncWithDb<typeof listReviewsRoute>(async (c) => {
    const result = await listReviews(
      c.get("db")!,
      c.get("user")!,
      c.req.valid("query"),
    )
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "রিভিউ মডারেশন তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  }),
)

adminModerationRouter.openapi(
  listContributionsRoute,
  catchAsyncWithDb<typeof listContributionsRoute>(async (c) => {
    const result = await listContributions(
      c.get("db")!,
      c.get("user")!,
      c.req.valid("query"),
    )
    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "অবদান তালিকা পাওয়া গেছে।",
      data: result.items,
      meta: result.meta,
    })
  }),
)

adminModerationRouter.openapi(
  approveReviewRoute,
  catchAsyncWithDb<typeof approveReviewRoute>(async (c) => {
    const data = await moderateReview(c.get("db")!, c.get("user")!, {
      ...c.req.valid("json"),
      id: c.req.valid("param").id,
      decision: "APPROVED",
    })
    return sendResponse(c, {
      statusCode: 200,
      message: "রিভিউ অনুমোদিত হয়েছে।",
      data,
    })
  }),
)

adminModerationRouter.openapi(
  rejectReviewRoute,
  catchAsyncWithDb<typeof rejectReviewRoute>(async (c) => {
    const data = await moderateReview(c.get("db")!, c.get("user")!, {
      ...c.req.valid("json"),
      id: c.req.valid("param").id,
      decision: "REJECTED",
    })
    return sendResponse(c, {
      statusCode: 200,
      message: "রিভিউ প্রত্যাখ্যাত হয়েছে।",
      data,
    })
  }),
)

adminModerationRouter.openapi(
  approveContributionRoute,
  catchAsyncWithDb<typeof approveContributionRoute>(async (c) => {
    const data = await moderateContribution(c.get("db")!, c.get("user")!, {
      ...c.req.valid("json"),
      id: c.req.valid("param").id,
      decision: "APPROVED",
    })
    return sendResponse(c, {
      statusCode: 200,
      message: "অবদান অনুমোদিত হয়েছে।",
      data,
    })
  }),
)

adminModerationRouter.openapi(
  rejectContributionRoute,
  catchAsyncWithDb<typeof rejectContributionRoute>(async (c) => {
    const data = await moderateContribution(c.get("db")!, c.get("user")!, {
      ...c.req.valid("json"),
      id: c.req.valid("param").id,
      decision: "REJECTED",
    })
    return sendResponse(c, {
      statusCode: 200,
      message: "অবদান প্রত্যাখ্যাত হয়েছে।",
      data,
    })
  }),
)

adminModerationRouter.openapi(
  requestRevisionRoute,
  catchAsyncWithDb<typeof requestRevisionRoute>(async (c) => {
    const data = await moderateContribution(c.get("db")!, c.get("user")!, {
      ...c.req.valid("json"),
      id: c.req.valid("param").id,
      decision: "NEEDS_REVISION",
    })
    return sendResponse(c, {
      statusCode: 200,
      message: "অবদানের সংশোধন চাওয়া হয়েছে।",
      data,
    })
  }),
)
adminModerationRouter.openapi(
  undoContributionRoute,
  catchAsyncWithDb<typeof undoContributionRoute>(async (c) =>
    sendResponse(c, {
      statusCode: 200,
      message: "আগের তথ্য ফিরে এসেছে।",
      data: await undoUnattended(
        c.get("db")!,
        c.get("user")!,
        c.req.valid("param").id,
      ),
    }),
  ),
)
adminModerationRouter.route("/", moderationDetailRouter)
export default adminModerationRouter
