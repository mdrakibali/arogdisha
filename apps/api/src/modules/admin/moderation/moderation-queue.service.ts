import type { ContributionStatus, ReviewStatus } from "@arogdisha/contracts"
import { and, asc, desc, eq, isNull, sql } from "drizzle-orm"
import { z } from "zod"

import type { Database } from "../../../db"
import {
  contributions,
  reviews,
  stagedRevisions,
  users,
} from "../../../db/schema"
import type { AuthUser } from "../../../types/env"
import { ApiError } from "../../../utils/apiError"
import {
  buildPaginationMeta,
  getPaginationParams,
} from "../../../utils/paginate"
import { toContributionSummary } from "../../contributions/contributions.dto"
import { toMyReviewItem } from "../../reviews/reviews.dto"
import {
  assertModerator,
  contributionScope,
  reviewScope,
} from "./moderation-scope"

type QueueQuery<Status> = { status?: Status; page: number; limit: number }

export async function listReviews(
  db: Database,
  actor: AuthUser,
  query: QueueQuery<ReviewStatus>,
) {
  await assertModerator(db, actor)
  const { page, limit, offset } = getPaginationParams(query)
  const where = and(
    isNull(reviews.deletedAt),
    query.status ? eq(reviews.status, query.status) : undefined,
    reviewScope(db, actor),
  )
  const [total] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(reviews)
    .where(where)
  const rows = await reviewQuery(db)
    .where(where)
    .orderBy(desc(reviews.createdAt), asc(reviews.id))
    .limit(limit)
    .offset(offset)
  return {
    items: rows.map(reviewDto),
    meta: buildPaginationMeta(total?.count ?? 0, page, limit),
  }
}

export async function listContributions(
  db: Database,
  actor: AuthUser,
  query: QueueQuery<ContributionStatus>,
) {
  await assertModerator(db, actor)
  const { page, limit, offset } = getPaginationParams(query)
  const where = and(
    query.status ? eq(contributions.status, query.status) : undefined,
    contributionScope(db, actor),
  )
  const [total] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(contributions)
    .where(where)
  const rows = await contributionQuery(db)
    .where(where)
    .orderBy(desc(contributions.createdAt), asc(contributions.id))
    .limit(limit)
    .offset(offset)

  return {
    items: rows.map(contributionDto),
    meta: buildPaginationMeta(total?.count ?? 0, page, limit),
  }
}

export async function getModerationReview(
  db: Database,
  actor: AuthUser,
  id: string,
) {
  await assertModerator(db, actor)
  const [row] = await reviewQuery(db).where(
    and(eq(reviews.id, id), isNull(reviews.deletedAt), reviewScope(db, actor)),
  )
  if (!row) throw ApiError.notFound("রিভিউ খুঁজে পাওয়া যায়নি।")
  return reviewDto(row)
}

export async function getModerationContribution(
  db: Database,
  actor: AuthUser,
  id: string,
) {
  await assertModerator(db, actor)
  const [row] = await contributionQuery(db).where(
    and(eq(contributions.id, id), contributionScope(db, actor)),
  )
  if (!row) throw ApiError.notFound("অবদান খুঁজে পাওয়া যায়নি।")
  return contributionDto(row)
}

function reviewQuery(db: Database) {
  return db
    .select({ row: reviews, authorName: users.name })
    .from(reviews)
    .innerJoin(users, eq(reviews.authorUserId, users.id))
}

function contributionQuery(db: Database) {
  return db
    .select({
      row: contributions,
      submittedByName: users.name,
      proposedPayload: stagedRevisions.proposedPayload,
      baseVersion: stagedRevisions.baseVersion,
    })
    .from(contributions)
    .innerJoin(users, eq(contributions.submittedByUserId, users.id))
    .leftJoin(
      stagedRevisions,
      eq(stagedRevisions.contributionId, contributions.id),
    )
}

function reviewDto({
  row,
  authorName,
}: Awaited<ReturnType<typeof reviewQuery>>[number]) {
  return {
    ...toMyReviewItem(row),
    authorName,
    redactedComment: row.redactedComment,
  }
}

function contributionDto({
  row,
  proposedPayload,
  submittedByName,
  baseVersion,
}: Awaited<ReturnType<typeof contributionQuery>>[number]) {
  return {
    ...toContributionSummary(row),
    submittedByName,
    proposedPayload:
      z.record(z.string(), z.unknown()).safeParse(proposedPayload).data ?? null,
    baseVersion,
  }
}
