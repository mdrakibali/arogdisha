import type {
  MyReviewItem,
  RatingSummary,
  ReviewTargetType,
  ReviewUpdate,
  UserRole,
} from "@arogdisha/contracts"
import { and, eq, isNull } from "drizzle-orm"

import type { Database } from "../../db"
import { reviews } from "../../db/schema"
import { assertResourceOwnership } from "../../middleware/ownership"
import { ApiError } from "../../utils/apiError"
import { buildPaginationMeta, getPaginationParams } from "../../utils/paginate"
import { notifyStaff } from "../notifications/notifications.service"
import { toMyReviewItem } from "./reviews.dto"
import {
  findPublishedReviewById,
  findReviewRejectionFeedback,
  isReviewTargetPublished,
  queryApprovedRatingBuckets,
  queryMyReviewsPage,
  queryPublishedReviewsPage,
} from "./reviews.repository"
import type { MyReviewsQuery, PublicReviewsQuery } from "./reviews.validation"

export async function assertReviewTargetPublished(
  db: Pick<Database, "select">,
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
      authorName: "পরিচয় গোপন",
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
    authorName: "পরিচয় গোপন",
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
    if (
      row.rating === 1 ||
      row.rating === 2 ||
      row.rating === 3 ||
      row.rating === 4 ||
      row.rating === 5
    ) {
      distribution[row.rating] = row.count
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
  const rejectedIds = rows
    .filter((row) => row.status === "REJECTED")
    .map((row) => row.id)
  const feedback = await findReviewRejectionFeedback(db, rejectedIds)
  return {
    items: rows.map((row) => toMyReviewItem(row, feedback.get(row.id))),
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
  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(reviews)
      .where(and(eq(reviews.id, reviewId), isNull(reviews.deletedAt)))
      .for("update")
    if (!existing) throw ApiError.notFound("রিভিউ খুঁজে পাওয়া যায়নি।")

    assertResourceOwnership({
      ownerUserId: existing.authorUserId,
      actorUserId,
      actorRole,
    })
    await assertReviewTargetPublished(
      tx,
      existing.targetType,
      existing.targetId,
    )

    const [updated] = await tx
      .update(reviews)
      .set({
        rating: input.rating,
        visitContext: input.visitContext,
        comment: input.comment,
        redactedComment:
          input.comment !== undefined && input.comment !== existing.comment
            ? null
            : existing.redactedComment,
        status: "PENDING",
        publishedAt: null,
        updatedAt: new Date(
          Math.max(
            Date.now(),
            (
              existing.updatedAt ??
              existing.publishedAt ??
              existing.createdAt
            ).getTime() + 1,
          ),
        ),
      })
      .where(eq(reviews.id, reviewId))
      .returning()
    if (!updated) throw ApiError.internal("রিভিউ আপডেট করা যায়নি।")
    if (existing.status !== "PENDING")
      await notifyStaff(tx, "reviews", actorUserId)
    return toMyReviewItem(updated)
  })
}

export async function deleteMyReview(
  db: Database,
  reviewId: string,
  actorUserId: string,
) {
  const [deleted] = await db
    .update(reviews)
    .set({
      deletedAt: new Date(),
      deletedBy: actorUserId,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(reviews.id, reviewId),
        eq(reviews.authorUserId, actorUserId),
        isNull(reviews.deletedAt),
      ),
    )
    .returning({ id: reviews.id })
  if (!deleted) throw ApiError.notFound("রিভিউ খুঁজে পাওয়া যায়নি।")
  return { id: deleted.id, deleted: true }
}
