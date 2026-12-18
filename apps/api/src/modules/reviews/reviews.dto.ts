import type { MyReviewItem } from "@arogdisha/contracts"

import type { reviews } from "../../db/schema"

export function toMyReviewItem(row: typeof reviews.$inferSelect): MyReviewItem {
  return {
    id: row.id,
    targetType: row.targetType,
    targetId: row.targetId,
    rating: row.rating,
    visitContext: row.visitContext ?? null,
    comment: row.comment,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: (
      row.updatedAt ??
      row.publishedAt ??
      row.createdAt
    ).toISOString(),
    publishedAt: row.publishedAt?.toISOString() ?? null,
  }
}
