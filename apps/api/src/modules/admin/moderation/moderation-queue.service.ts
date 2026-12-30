import {
  ThakurgaonUpazilaSlugSchema,
  ContributionTargetEntityTypeSchema,
  type AdminContributionQueueQuerySchema,
  type AdminReviewQueueQuerySchema,
} from "@arogdisha/contracts"
import {
  and,
  asc,
  desc,
  eq,
  ilike,
  inArray,
  isNull,
  or,
  sql,
  type SQLWrapper,
} from "drizzle-orm"
import { z } from "zod"

import type { Database } from "../../../db"
import { assertAdmin } from "../../../middleware/authorization"
import {
  auditEvents,
  contributions,
  reviews,
  stagedRevisions,
  users,
} from "../../../db/schema"
import type { AuthUser } from "../../../types/env"
import { getContributionCurrentValues } from "./contribution-current-values"
import { containsPattern } from "../../../utils/like"
import {
  contributionTargetFields,
  reviewTargetFields,
} from "./moderation-queue-targets"
import { ApiError } from "../../../utils/apiError"
import {
  buildPaginationMeta,
  getPaginationParams,
} from "../../../utils/paginate"
import { listContributionDecisions } from "../../contributions/contributions.repository"
import { getPublishedTargetVersion } from "../../contributions/contribution-target.service"
import { UNATTENDED_ACTIONS } from "../../contributions/unattended-publish.service"
import { toContributionSummary } from "../../contributions/contributions.dto"
import { toMyReviewItem } from "../../reviews/reviews.dto"

const publishedBy = (id: SQLWrapper, actions: readonly string[]) => sql`exists (
  select 1 from ${auditEvents} where ${auditEvents.entityId} = ${id}::text
    and ${inArray(auditEvents.action, [...actions])})`

/** Whoever waits longest comes first. Decided ones show the newest first. */
const waitingOrder = (status?: string) => (status === "PENDING" ? asc : desc)

export async function listReviews(
  db: Database,
  actor: AuthUser,
  query: z.output<typeof AdminReviewQueueQuerySchema>,
) {
  assertAdmin(actor)
  const { page, limit, offset } = getPaginationParams(query)
  const target = reviewTargetFields(db)
  const pattern = containsPattern(query.q)
  const where = and(
    isNull(reviews.deletedAt),
    query.targetType ? eq(reviews.targetType, query.targetType) : undefined,
    query.upazila ? eq(target.upazila, query.upazila) : undefined,
    pattern
      ? or(ilike(target.targetName, pattern), ilike(reviews.comment, pattern))
      : undefined,
    query.status ? eq(reviews.status, query.status) : undefined,
    query.unattended
      ? and(
          eq(reviews.status, "APPROVED"),
          publishedBy(reviews.id, ["REVIEW_AUTO_APPROVED"]),
        )
      : undefined,
  )
  const [total] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(reviews)
    .where(where)
  const rows = await reviewQuery(db)
    .where(where)
    .orderBy(waitingOrder(query.status)(reviews.createdAt), asc(reviews.id))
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
  query: z.output<typeof AdminContributionQueueQuerySchema>,
) {
  assertAdmin(actor)
  const { page, limit, offset } = getPaginationParams(query)
  const target = contributionTargetFields(db)
  const pattern = containsPattern(query.q)
  const where = and(
    query.category ? eq(contributions.category, query.category) : undefined,
    query.upazila ? eq(target.upazila, query.upazila) : undefined,
    pattern
      ? or(
          ilike(target.targetName, pattern),
          ilike(contributions.sourceNote, pattern),
        )
      : undefined,
    query.status ? eq(contributions.status, query.status) : undefined,
    query.unattended
      ? and(
          eq(contributions.status, "APPROVED"),
          publishedBy(contributions.id, UNATTENDED_ACTIONS),
        )
      : undefined,
  )
  const [total] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(contributions)
    .where(where)
  const rows = await contributionQuery(db)
    .where(where)
    .orderBy(
      waitingOrder(query.status)(contributions.createdAt),
      asc(contributions.id),
    )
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
  assertAdmin(actor)
  const [row] = await reviewQuery(db).where(
    and(eq(reviews.id, id), isNull(reviews.deletedAt)),
  )
  if (!row) throw ApiError.notFound("রিভিউ খুঁজে পাওয়া যায়নি।")
  return reviewDto(row)
}

export async function getModerationContribution(
  db: Database,
  actor: AuthUser,
  id: string,
) {
  assertAdmin(actor)
  const [row] = await contributionQuery(db).where(and(eq(contributions.id, id)))
  if (!row) throw ApiError.notFound("অবদান খুঁজে পাওয়া যায়নি।")
  const target = ContributionTargetEntityTypeSchema.safeParse(
    row.row.targetEntityType,
  )
  const targetId = row.row.targetEntityId
  const [moderationHistory, currentTargetVersion] = await Promise.all([
    listContributionDecisions(db, id),
    target.success && targetId
      ? getPublishedTargetVersion(db, target.data, targetId)
      : undefined,
  ])
  const currentValues =
    target.success && targetId && currentTargetVersion !== undefined
      ? await getContributionCurrentValues(
          db,
          target.data,
          targetId,
          currentTargetVersion,
        )
      : null
  return {
    ...contributionDto(row),
    currentValues,
    moderationHistory,
    appliedAt: row.appliedAt?.toISOString() ?? null,
    currentTargetVersion: currentTargetVersion ?? null,
    conflict:
      row.baseVersion !== null &&
      !!targetId &&
      !row.appliedAt &&
      row.baseVersion !== currentTargetVersion,
  }
}

function reviewQuery(db: Database) {
  return db
    .select({ row: reviews, authorName: users.name, ...reviewTargetFields(db) })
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
      appliedAt: stagedRevisions.appliedAt,
      ...contributionTargetFields(db),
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
  targetName,
  targetSlug,
  upazila,
}: Awaited<ReturnType<typeof reviewQuery>>[number]) {
  return {
    ...toMyReviewItem(row),
    authorName,
    targetName: targetName ?? null,
    targetSlug: targetSlug ?? null,
    upazila: parseArea(upazila),
    redactedComment: row.redactedComment,
  }
}

function contributionDto({
  row,
  proposedPayload,
  submittedByName,
  baseVersion,
  targetName,
  upazila,
}: Awaited<ReturnType<typeof contributionQuery>>[number]) {
  return {
    ...toContributionSummary(row),
    submittedByName,
    targetName: targetName ?? null,
    upazila: parseArea(upazila),
    proposedPayload:
      z.record(z.string(), z.unknown()).safeParse(proposedPayload).data ?? null,
    baseVersion,
  }
}

function parseArea(value: string | null) {
  return ThakurgaonUpazilaSlugSchema.safeParse(value).data ?? null
}
