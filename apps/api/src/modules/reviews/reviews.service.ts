import type {
  MyReviewItem,
  RatingSummary,
  ReviewSubmission,
  ReviewTargetType,
  ReviewUpdate,
  UserRole,
} from "@arogdisha/contracts"
import { and, eq, isNull } from "drizzle-orm"

import type { Database } from "../../db"
import { auditEvents, moderationDecisions, reviews } from "../../db/schema"
import { assertResourceOwnership } from "../../middleware/ownership"
import { ApiError } from "../../utils/apiError"
import { buildPaginationMeta, getPaginationParams } from "../../utils/paginate"
import {
  findPublishedReviewById,
  isReviewTargetPublished,
  queryApprovedRatingBuckets,
  queryMyReviewsPage,
  queryPublishedReviewsPage,
} from "./reviews.repository"
import type { MyReviewsQuery, PublicReviewsQuery } from "./reviews.validation"

function toMyReviewItem(row: typeof reviews.$inferSelect): MyReviewItem {
  return {
    id: row.id,
    targetType: row.targetType,
    targetId: row.targetId,
    rating: row.rating,
    visitContext: row.visitContext ?? null,
    comment: row.comment,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    publishedAt: row.publishedAt?.toISOString() ?? null,
  }
}

export async function assertReviewTargetPublished(
  db: Database,
  targetType: ReviewTargetType,
  targetId: string,
): Promise<void> {
  const exists = await isReviewTargetPublished(db, targetType, targetId)
  if (!exists) {
    throw ApiError.notFound(
      "সংশ্লিষ্ট প্রোফাইল বা প্রতিষ্ঠানের তথ্য খুঁজে পাওয়া যায়নি।",
    )
  }
}

export async function createReview(
  db: Database,
  actorUserId: string,
  input: ReviewSubmission,
): Promise<MyReviewItem> {
  return db.transaction(async (tx) => {
    await assertReviewTargetPublished(
      tx as unknown as Database,
      input.targetType,
      input.targetId,
    )

    const [existing] = await tx
      .select({ id: reviews.id })
      .from(reviews)
      .where(
        and(
          eq(reviews.authorUserId, actorUserId),
          eq(reviews.targetType, input.targetType),
          eq(reviews.targetId, input.targetId),
          isNull(reviews.deletedAt),
        ),
      )
      .limit(1)

    if (existing) {
      throw ApiError.conflict(
        "আপনি ইতিমধ্যে এই প্রোফাইলে একটি রিভিউ জমা দিয়েছেন।",
      )
    }

    const [created] = await tx
      .insert(reviews)
      .values({
        authorUserId: actorUserId,
        targetType: input.targetType,
        targetId: input.targetId,
        rating: input.rating,
        visitContext: input.visitContext ?? null,
        comment: input.comment,
        status: "PENDING",
        publishedAt: null,
      })
      .returning()

    if (!created) throw ApiError.internal("রিভিউ সংরক্ষণ করা যায়নি।")
    return toMyReviewItem(created)
  })
}

export async function listPublishedReviews(
  db: Database,
  query: PublicReviewsQuery,
) {
  await assertReviewTargetPublished(db, query.targetType, query.targetId)
  const { page, limit, offset } = getPaginationParams(query)
  const { total, rows } = await queryPublishedReviewsPage(
    db,
    query,
    limit,
    offset,
  )

  return {
    items: rows.map((row) => ({
      id: row.id,
      authorName: row.authorName,
      rating: row.rating,
      visitContext: row.visitContext ?? null,
      comment: row.redactedComment ?? row.comment,
      publishedAt: (row.publishedAt ?? row.createdAt).toISOString(),
    })),
    meta: buildPaginationMeta(total, page, limit),
  }
}

export async function getPublishedReviewById(db: Database, reviewId: string) {
  const row = await findPublishedReviewById(db, reviewId)
  if (!row) throw ApiError.notFound("রিভিউ খুঁজে পাওয়া যায়নি।")
  await assertReviewTargetPublished(db, row.targetType, row.targetId)

  return {
    id: row.id,
    authorName: row.authorName,
    rating: row.rating,
    visitContext: row.visitContext ?? null,
    comment: row.redactedComment ?? row.comment,
    publishedAt: (row.publishedAt ?? row.createdAt).toISOString(),
  }
}

export async function getTargetRatingSummary(
  db: Database,
  targetType: ReviewTargetType,
  targetId: string,
): Promise<RatingSummary> {
  await assertReviewTargetPublished(db, targetType, targetId)
  const rows = await queryApprovedRatingBuckets(db, targetType, targetId)

  const distribution = { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 }
  let totalReviews = 0
  let weightedSum = 0

  for (const row of rows) {
    const key = String(row.rating) as keyof typeof distribution
    if (key in distribution) {
      distribution[key] = row.count
      totalReviews += row.count
      weightedSum += row.rating * row.count
    }
  }

  const averageRating =
    totalReviews > 0 ? Math.round((weightedSum / totalReviews) * 10) / 10 : null

  return { averageRating, totalReviews, distribution }
}

export async function listMyReviews(
  db: Database,
  actorUserId: string,
  query: MyReviewsQuery,
) {
  const { page, limit, offset } = getPaginationParams(query)
  const { total, rows } = await queryMyReviewsPage(
    db,
    actorUserId,
    query,
    limit,
    offset,
  )
  return {
    items: rows.map(toMyReviewItem),
    meta: buildPaginationMeta(total, page, limit),
  }
}

export async function updateMyReview(
  db: Database,
  reviewId: string,
  actorUserId: string,
  actorRole: UserRole,
  input: ReviewUpdate,
): Promise<MyReviewItem> {
  const [existing] = await db
    .select()
    .from(reviews)
    .where(and(eq(reviews.id, reviewId), isNull(reviews.deletedAt)))
    .limit(1)

  if (!existing) throw ApiError.notFound("রিভিউ খুঁজে পাওয়া যায়নি।")

  assertResourceOwnership({
    ownerUserId: existing.authorUserId,
    actorUserId,
    actorRole,
  })

  const [updated] = await db
    .update(reviews)
    .set({
      rating: input.rating ?? existing.rating,
      visitContext:
        input.visitContext !== undefined
          ? input.visitContext
          : existing.visitContext,
      comment: input.comment ?? existing.comment,
      status: "PENDING",
      publishedAt: null,
    })
    .where(eq(reviews.id, reviewId))
    .returning()

  if (!updated) throw ApiError.internal("রিভিউ হালনাগাদ করা যায়নি।")
  return toMyReviewItem(updated)
}

export async function deleteMyReview(
  db: Database,
  reviewId: string,
  actorUserId: string,
  actorRole: UserRole,
) {
  const [existing] = await db
    .select()
    .from(reviews)
    .where(and(eq(reviews.id, reviewId), isNull(reviews.deletedAt)))
    .limit(1)

  if (!existing) throw ApiError.notFound("রিভিউ খুঁজে পাওয়া যায়নি।")

  assertResourceOwnership({
    ownerUserId: existing.authorUserId,
    actorUserId,
    actorRole,
  })

  await db
    .update(reviews)
    .set({ deletedAt: new Date(), deletedBy: actorUserId })
    .where(eq(reviews.id, reviewId))

  return { id: reviewId, deleted: true }
}

export async function moderateReview(
  db: Database,
  options: {
    reviewId: string
    moderatorUserId: string
    decision: "APPROVED" | "REJECTED"
    reason: string
  },
) {
  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(reviews)
      .where(and(eq(reviews.id, options.reviewId), isNull(reviews.deletedAt)))
      .limit(1)

    if (!existing) throw ApiError.notFound("রিভিউ খুঁজে পাওয়া যায়নি।")
    if (existing.authorUserId === options.moderatorUserId) {
      throw ApiError.forbidden("নিজের রিভিউ অনুমোদন করা যাবে না।")
    }
    if (existing.status === options.decision) {
      throw ApiError.conflict("রিভিউটি ইতিমধ্যে এই অবস্থায় রয়েছে।")
    }

    const [updated] = await tx
      .update(reviews)
      .set({
        status: options.decision,
        publishedAt: options.decision === "APPROVED" ? new Date() : null,
      })
      .where(eq(reviews.id, options.reviewId))
      .returning()

    await tx.insert(moderationDecisions).values({
      entityType: "review",
      entityId: options.reviewId,
      moderatorUserId: options.moderatorUserId,
      decision: options.decision,
      reason: options.reason,
    })

    await tx.insert(auditEvents).values({
      actorUserId: options.moderatorUserId,
      action: `REVIEW_${options.decision}`,
      entityType: "review",
      entityId: options.reviewId,
    })

    return updated
  })
}
