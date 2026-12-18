import {
  AdminModerationReasonSchema,
  ContributionStatusSchema,
  ReviewStatusSchema,
} from "@arogdisha/contracts"
import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi"
import { and, desc, eq, isNull, sql, type SQL } from "drizzle-orm"

import { contributions, reviews, stagedRevisions, users } from "../../../db/schema"
import { requirePermission } from "../../../middleware/authorization"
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
import { buildPaginationMeta, getPaginationParams } from "../../../utils/paginate"
import { uuidParamSchema } from "../../../validators/common.validator"
import { moderateContribution } from "../../contributions/contributions.service"
import { moderateReview } from "../../reviews/reviews.service"

const adminModerationRouter = new OpenAPIHono<AppContext>({ defaultHook })

const listReviewsRoute = createRoute({
  method: "get",
  path: "/reviews",
  operationId: "listAdminReviews",
  tags: ["Admin Reviews"],
  summary: "List reviews for moderation queue",
  middleware: [requirePermission("moderation:review")] as const,
  request: {
    query: z.object({
      status: ReviewStatusSchema.optional(),
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(100).default(20),
    }),
  },
  responses: {
    200: createPaginatedApiResponseSchema(z.unknown(), "রিভিউ মডারেশন তালিকা"),
  },
})

const approveReviewRoute = createRoute({
  method: "post",
  path: "/reviews/{id}/approve",
  operationId: "approveAdminReview",
  tags: ["Admin Reviews"],
  summary: "Approve a pending review",
  middleware: [requirePermission("moderation:review")] as const,
  request: {
    params: uuidParamSchema,
    body: {
      content: { "application/json": { schema: AdminModerationReasonSchema } },
    },
  },
  responses: {
    200: createApiResponseSchema(z.unknown(), "রিভিউ অনুমোদিত হয়েছে"),
    403: createErrorResponseSchema("নিজের রিভিউ অনুমোদন করা যাবে না।"),
  },
})

const rejectReviewRoute = createRoute({
  method: "post",
  path: "/reviews/{id}/reject",
  operationId: "rejectAdminReview",
  tags: ["Admin Reviews"],
  summary: "Reject a review",
  middleware: [requirePermission("moderation:review")] as const,
  request: {
    params: uuidParamSchema,
    body: {
      content: { "application/json": { schema: AdminModerationReasonSchema } },
    },
  },
  responses: {
    200: createApiResponseSchema(z.unknown(), "রিভিউ প্রত্যাখ্যাত হয়েছে"),
  },
})

const listContributionsRoute = createRoute({
  method: "get",
  path: "/contributions",
  operationId: "listAdminContributions",
  tags: ["Admin Contributions"],
  summary: "List community contributions & staged revisions queue",
  middleware: [requirePermission("moderation:submission")] as const,
  request: {
    query: z.object({
      status: ContributionStatusSchema.optional(),
      page: z.coerce.number().int().min(1).default(1),
      limit: z.coerce.number().int().min(1).max(100).default(20),
    }),
  },
  responses: {
    200: createPaginatedApiResponseSchema(z.unknown(), "অবদান মডারেশন তালিকা"),
  },
})

const approveContributionRoute = createRoute({
  method: "post",
  path: "/contributions/{id}/approve",
  operationId: "approveAdminContribution",
  tags: ["Admin Contributions"],
  summary: "Approve a staged contribution atomically with optimistic concurrency",
  middleware: [requirePermission("moderation:submission")] as const,
  request: {
    params: uuidParamSchema,
    body: {
      content: { "application/json": { schema: AdminModerationReasonSchema } },
    },
  },
  responses: {
    200: createApiResponseSchema(z.unknown(), "অবদান অনুমোদিত হয়েছে"),
    409: createErrorResponseSchema("সংস্করণ দ্বন্দ্ব বা অবৈধ অবস্থা।"),
  },
})

const rejectContributionRoute = createRoute({
  method: "post",
  path: "/contributions/{id}/reject",
  operationId: "rejectAdminContribution",
  tags: ["Admin Contributions"],
  summary: "Reject a staged contribution",
  middleware: [requirePermission("moderation:submission")] as const,
  request: {
    params: uuidParamSchema,
    body: {
      content: { "application/json": { schema: AdminModerationReasonSchema } },
    },
  },
  responses: {
    200: createApiResponseSchema(z.unknown(), "অবদান প্রত্যাখ্যাত হয়েছে"),
  },
})

adminModerationRouter.openapi(
  listReviewsRoute,
  catchAsyncWithDb<typeof listReviewsRoute>(async (c) => {
    const db = c.get("db")!
    const query = c.req.valid("query")
    const { page, limit, offset } = getPaginationParams(query)
    const conds: SQL[] = [isNull(reviews.deletedAt)]
    if (query.status) conds.push(eq(reviews.status, query.status))
    const whereClause = and(...conds)

    const [countRow] = await db
      .select({ count: sql<number>`cast(count(*) as int)` })
      .from(reviews)
      .where(whereClause)

    const rows = await db
      .select({
        id: reviews.id,
        authorName: users.name,
        targetType: reviews.targetType,
        targetId: reviews.targetId,
        rating: reviews.rating,
        comment: reviews.comment,
        status: reviews.status,
        createdAt: reviews.createdAt,
      })
      .from(reviews)
      .innerJoin(users, eq(reviews.authorUserId, users.id))
      .where(whereClause)
      .orderBy(desc(reviews.createdAt))
      .limit(limit)
      .offset(offset)

    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "রিভিউ মডারেশন তালিকা পাওয়া গেছে।",
      data: rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
      meta: buildPaginationMeta(countRow?.count ?? 0, page, limit),
    })
  }),
)

adminModerationRouter.openapi(
  approveReviewRoute,
  catchAsyncWithDb<typeof approveReviewRoute>(async (c) => {
    const { id } = c.req.valid("param")
    const { reason } = c.req.valid("json")
    const data = await moderateReview(c.get("db")!, {
      reviewId: id,
      moderatorUserId: c.get("user")!.id,
      decision: "APPROVED",
      reason,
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
    const { id } = c.req.valid("param")
    const { reason } = c.req.valid("json")
    const data = await moderateReview(c.get("db")!, {
      reviewId: id,
      moderatorUserId: c.get("user")!.id,
      decision: "REJECTED",
      reason,
    })
    return sendResponse(c, {
      statusCode: 200,
      message: "রিভিউ প্রত্যাখ্যাত হয়েছে।",
      data,
    })
  }),
)

adminModerationRouter.openapi(
  listContributionsRoute,
  catchAsyncWithDb<typeof listContributionsRoute>(async (c) => {
    const db = c.get("db")!
    const query = c.req.valid("query")
    const { page, limit, offset } = getPaginationParams(query)
    const whereClause = query.status
      ? eq(contributions.status, query.status)
      : undefined

    const [countRow] = await db
      .select({ count: sql<number>`cast(count(*) as int)` })
      .from(contributions)
      .where(whereClause)

    const rows = await db
      .select({
        id: contributions.id,
        category: contributions.category,
        targetEntityType: contributions.targetEntityType,
        targetEntityId: contributions.targetEntityId,
        status: contributions.status,
        version: contributions.version,
        sourceNote: contributions.sourceNote,
        submittedByName: users.name,
        proposedPayload: stagedRevisions.proposedPayload,
        createdAt: contributions.createdAt,
      })
      .from(contributions)
      .innerJoin(users, eq(contributions.submittedByUserId, users.id))
      .leftJoin(
        stagedRevisions,
        eq(stagedRevisions.contributionId, contributions.id),
      )
      .where(whereClause)
      .orderBy(desc(contributions.createdAt))
      .limit(limit)
      .offset(offset)

    return sendPaginatedResponse(c, {
      statusCode: 200,
      message: "অবদান তালিকা পাওয়া গেছে।",
      data: rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
      meta: buildPaginationMeta(countRow?.count ?? 0, page, limit),
    })
  }),
)

adminModerationRouter.openapi(
  approveContributionRoute,
  catchAsyncWithDb<typeof approveContributionRoute>(async (c) => {
    const { id } = c.req.valid("param")
    const body = c.req.valid("json")
    const data = await moderateContribution(c.get("db")!, {
      contributionId: id,
      expectedVersion: body.expectedVersion ?? 1,
      moderatorUserId: c.get("user")!.id,
      decision: "APPROVED",
      reason: body.reason,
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
    const { id } = c.req.valid("param")
    const body = c.req.valid("json")
    const data = await moderateContribution(c.get("db")!, {
      contributionId: id,
      expectedVersion: body.expectedVersion ?? 1,
      moderatorUserId: c.get("user")!.id,
      decision: "REJECTED",
      reason: body.reason,
    })
    return sendResponse(c, {
      statusCode: 200,
      message: "অবদান প্রত্যাখ্যাত হয়েছে।",
      data,
    })
  }),
)

export default adminModerationRouter
