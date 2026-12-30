import type { MyReviewItem, ReviewSubmission } from "@arogdisha/contracts"
import { and, eq, isNull, sql } from "drizzle-orm"

import type { Database } from "../../db"
import { reviews } from "../../db/schema"
import { ApiError } from "../../utils/apiError"
import { notifyStaff } from "../notifications/notifications.service"
import { toMyReviewItem } from "./reviews.dto"
import { assertReviewTargetPublished } from "./reviews.service"

export async function createReview(
  db: Database,
  actorUserId: string,
  input: ReviewSubmission,
): Promise<MyReviewItem> {
  return db.transaction(async (tx) => {
    const key = JSON.stringify([actorUserId, input.targetType, input.targetId])
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${key}, 0))`,
    )
    await assertReviewTargetPublished(tx, input.targetType, input.targetId)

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

    if (!created) throw ApiError.internal("রিভিউ সেভ করা যায়নি।")
    await notifyStaff(tx, "reviews", actorUserId)
    return toMyReviewItem(created)
  })
}
