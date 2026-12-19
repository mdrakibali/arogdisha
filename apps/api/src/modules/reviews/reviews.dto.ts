import type { MyReviewItem } from "@arogdisha/contracts"

import type { reviews } from "../../db/schema"

export function toMyReviewItem(
  row: typeof reviews.$inferSelect,
  rejectionFeedback: MyReviewItem["rejectionFeedback"] = null,
): MyReviewItem {
  return {
    id: row.id,
    targetType: row.targetType,
    targetId: row.targetId,
    rating: row.rating,
    visitContext: row.visitContext ?? null,
    comment: row.comment,
    status: row.status,
    rejectionFeedback,
    createdAt: row.createdAt.toISOString(),
    updatedAt: (
      row.updatedAt ??
      row.publishedAt ??
      row.createdAt
    ).toISOString(),
    publishedAt: row.publishedAt?.toISOString() ?? null,
  }
}
