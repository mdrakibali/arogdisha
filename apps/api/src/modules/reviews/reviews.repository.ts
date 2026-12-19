import type { ReviewTargetType } from "@arogdisha/contracts"
import {
  and,
  asc,
  desc,
  eq,
  inArray,
  isNull,
  sql,
  type SQL,
  not,
} from "drizzle-orm"

import type { Database } from "../../db"
import {
  doctors,
  healthcareFacilities,
  moderationDecisions,
  reviews,
} from "../../db/schema"
import type { MyReviewsQuery, PublicReviewsQuery } from "./reviews.validation"

export async function isReviewTargetPublished(
  db: Pick<Database, "select">,
  targetType: ReviewTargetType,
  targetId: string,
): Promise<boolean> {
  if (targetType === "doctor") {
    const [row] = await db
      .select({ id: doctors.id })
      .from(doctors)
      .where(
        and(
          eq(doctors.id, targetId),
          eq(doctors.publicationStatus, "PUBLISHED"),
          not(doctors.isSample),
          isNull(doctors.deletedAt),
        ),
      )
      .limit(1)
    return Boolean(row)
  }

  const [fac] = await db
    .select({ id: healthcareFacilities.id })
    .from(healthcareFacilities)
    .where(
      and(
        eq(healthcareFacilities.id, targetId),
        eq(healthcareFacilities.facilityType, targetType),
        eq(healthcareFacilities.publicationStatus, "PUBLISHED"),
        not(healthcareFacilities.isSample),
        isNull(healthcareFacilities.deletedAt),
      ),
    )
    .limit(1)
  return Boolean(fac)
}

export async function queryPublishedReviewsPage(
  db: Database,
  query: PublicReviewsQuery,
  limit: number,
  offset: number,
) {
  const conditions: SQL[] = [
    eq(reviews.targetType, query.targetType),
    eq(reviews.targetId, query.targetId),
    eq(reviews.status, "APPROVED"),
    isNull(reviews.deletedAt),
  ]
  if (query.rating !== undefined) {
    conditions.push(eq(reviews.rating, query.rating))
  }

  const whereClause = and(...conditions)
  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(reviews)
    .where(whereClause)

  const orderByExpr =
    query.sort === "highest"
      ? desc(reviews.rating)
      : query.sort === "lowest"
        ? asc(reviews.rating)
        : desc(reviews.publishedAt)

  const rows = await db
    .select({
      id: reviews.id,
      rating: reviews.rating,
      visitContext: reviews.visitContext,
      comment: reviews.comment,
      redactedComment: reviews.redactedComment,
      publishedAt: reviews.publishedAt,
      createdAt: reviews.createdAt,
    })
    .from(reviews)
    .where(whereClause)
    .orderBy(orderByExpr, desc(reviews.createdAt), asc(reviews.id))
    .limit(limit)
    .offset(offset)

  return { total: countRow?.count ?? 0, rows }
}

export async function findPublishedReviewById(db: Database, reviewId: string) {
  const [row] = await db
    .select({
      id: reviews.id,
      targetType: reviews.targetType,
      targetId: reviews.targetId,
      rating: reviews.rating,
      visitContext: reviews.visitContext,
      comment: reviews.comment,
      redactedComment: reviews.redactedComment,
      publishedAt: reviews.publishedAt,
      createdAt: reviews.createdAt,
    })
    .from(reviews)
    .where(
      and(
        eq(reviews.id, reviewId),
        eq(reviews.status, "APPROVED"),
        isNull(reviews.deletedAt),
      ),
    )
    .limit(1)
  return row
}

export async function queryApprovedRatingBuckets(
  db: Database,
  targetType: ReviewTargetType,
  targetId: string,
) {
  return db
    .select({
      rating: reviews.rating,
      count: sql<number>`cast(count(*) as int)`,
    })
    .from(reviews)
    .where(
      and(
        eq(reviews.targetType, targetType),
        eq(reviews.targetId, targetId),
        eq(reviews.status, "APPROVED"),
        isNull(reviews.deletedAt),
      ),
    )
    .groupBy(reviews.rating)
}

export async function queryMyReviewsPage(
  db: Database,
  actorUserId: string,
  query: MyReviewsQuery,
  limit: number,
  offset: number,
) {
  const conditions: SQL[] = [
    eq(reviews.authorUserId, actorUserId),
    isNull(reviews.deletedAt),
  ]
  if (query.status) {
    conditions.push(eq(reviews.status, query.status))
  }

  const whereClause = and(...conditions)
  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(reviews)
    .where(whereClause)

  const rows = await db
    .select()
    .from(reviews)
    .where(whereClause)
    .orderBy(desc(reviews.createdAt), asc(reviews.id))
    .limit(limit)
    .offset(offset)

  return { total: countRow?.count ?? 0, rows }
}

export async function findReviewRejectionFeedback(
  db: Pick<Database, "selectDistinctOn">,
  rejectedIds: string[],
) {
  if (rejectedIds.length === 0) return new Map()

  const rows = await db
    .selectDistinctOn([moderationDecisions.entityId], {
      id: moderationDecisions.entityId,
      reason: moderationDecisions.reason,
      createdAt: moderationDecisions.createdAt,
    })
    .from(moderationDecisions)
    .where(
      and(
        eq(moderationDecisions.entityType, "review"),
        eq(moderationDecisions.decision, "REJECTED"),
        inArray(moderationDecisions.entityId, rejectedIds),
      ),
    )
    .orderBy(
      asc(moderationDecisions.entityId),
      desc(moderationDecisions.createdAt),
      desc(moderationDecisions.id),
    )

  return new Map(
    rows.map(({ id, reason, createdAt }) => [
      id,
      { reason, createdAt: createdAt.toISOString() },
    ]),
  )
}
