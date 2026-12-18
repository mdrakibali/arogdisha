import type {
  ContributionDetail,
  ContributionSubmission,
  ContributionSummary,
  ContributionUpdate,
  UserRole,
} from "@arogdisha/contracts"
import { and, eq } from "drizzle-orm"

import type { Database } from "../../db"
import {
  auditEvents,
  contributions,
  moderationDecisions,
  stagedRevisions,
} from "../../db/schema"
import { assertResourceOwnership } from "../../middleware/ownership"
import { ApiError } from "../../utils/apiError"
import { buildPaginationMeta, getPaginationParams } from "../../utils/paginate"
import {
  findContributionAndRevision,
  queryMyContributionsPage,
} from "./contributions.repository"
import {
  assertSafeProposedPayload,
  type MyContributionsQuery,
} from "./contributions.validation"

const EDITABLE_STATUSES = new Set(["DRAFT", "PENDING", "NEEDS_REVISION"])

function toContributionSummary(
  row: typeof contributions.$inferSelect,
): ContributionSummary {
  return {
    id: row.id,
    category: row.category,
    targetEntityType: row.targetEntityType ?? null,
    targetEntityId: row.targetEntityId ?? null,
    status: row.status,
    sourceNote: row.sourceNote ?? null,
    version: row.version,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

export async function createContribution(
  db: Database,
  actorUserId: string,
  input: ContributionSubmission,
): Promise<ContributionDetail> {
  assertSafeProposedPayload(input.proposedPayload)

  return db.transaction(async (tx) => {
    const [created] = await tx
      .insert(contributions)
      .values({
        submittedByUserId: actorUserId,
        category: input.category,
        targetEntityType: input.targetEntityType ?? null,
        targetEntityId: input.targetEntityId ?? null,
        status: "PENDING",
        sourceNote: input.sourceNote ?? null,
        version: 1,
      })
      .returning()

    if (!created) throw ApiError.internal("অবদান সংরক্ষণ করা যায়নি।")

    const [revision] = await tx
      .insert(stagedRevisions)
      .values({
        contributionId: created.id,
        baseVersion: input.baseVersion,
        proposedPayload: input.proposedPayload,
        diffSummary: { changedFields: Object.keys(input.proposedPayload) },
      })
      .returning()

    return {
      ...toContributionSummary(created),
      baseVersion: revision?.baseVersion ?? input.baseVersion,
      proposedPayload: input.proposedPayload,
      diffSummary:
        (revision?.diffSummary as Record<string, unknown> | null) ?? null,
      appliedAt: revision?.appliedAt?.toISOString() ?? null,
    }
  })
}

export async function listMyContributions(
  db: Database,
  actorUserId: string,
  query: MyContributionsQuery,
) {
  const { page, limit, offset } = getPaginationParams(query)
  const { total, rows } = await queryMyContributionsPage(
    db,
    actorUserId,
    query,
    limit,
    offset,
  )
  return {
    items: rows.map(toContributionSummary),
    meta: buildPaginationMeta(total, page, limit),
  }
}

export async function getMyContributionById(
  db: Database,
  contributionId: string,
  actorUserId: string,
  actorRole: UserRole,
): Promise<ContributionDetail> {
  const found = await findContributionAndRevision(db, contributionId)
  if (!found) throw ApiError.notFound("অবদানের তথ্য খুঁজে পাওয়া যায়নি।")

  assertResourceOwnership({
    ownerUserId: found.row.submittedByUserId,
    actorUserId,
    actorRole,
  })

  return {
    ...toContributionSummary(found.row),
    baseVersion: found.revision?.baseVersion ?? 1,
    proposedPayload:
      (found.revision?.proposedPayload as Record<string, unknown> | undefined) ??
      {},
    diffSummary:
      (found.revision?.diffSummary as
        | Record<string, unknown>
        | null
        | undefined) ?? null,
    appliedAt: found.revision?.appliedAt?.toISOString() ?? null,
  }
}

export async function updateMyContribution(
  db: Database,
  contributionId: string,
  actorUserId: string,
  actorRole: UserRole,
  input: ContributionUpdate,
): Promise<ContributionDetail> {
  if (input.proposedPayload) assertSafeProposedPayload(input.proposedPayload)

  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(contributions)
      .where(eq(contributions.id, contributionId))
      .limit(1)

    if (!existing) throw ApiError.notFound("অবদানের তথ্য খুঁজে পাওয়া যায়নি।")

    assertResourceOwnership({
      ownerUserId: existing.submittedByUserId,
      actorUserId,
      actorRole,
    })

    if (!EDITABLE_STATUSES.has(existing.status)) {
      throw ApiError.conflict(
        "অনুমোদিত, প্রত্যাখ্যাত বা প্রত্যাহারকৃত অবদান সম্পাদনা করা যাবে না।",
      )
    }

    const [updated] = await tx
      .update(contributions)
      .set({
        sourceNote:
          input.sourceNote !== undefined
            ? input.sourceNote
            : existing.sourceNote,
        status: "PENDING",
        version: existing.version + 1,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(contributions.id, contributionId),
          eq(contributions.version, existing.version),
        ),
      )
      .returning()

    if (!updated) throw ApiError.conflict("অবদানটি ইতিমধ্যে পরিবর্তিত হয়েছে।")

    if (input.proposedPayload) {
      await tx
        .update(stagedRevisions)
        .set({
          proposedPayload: input.proposedPayload,
          diffSummary: { changedFields: Object.keys(input.proposedPayload) },
        })
        .where(eq(stagedRevisions.contributionId, contributionId))
    }

    return getMyContributionById(
      tx as unknown as Database,
      contributionId,
      actorUserId,
      actorRole,
    )
  })
}

export async function withdrawMyContribution(
  db: Database,
  contributionId: string,
  actorUserId: string,
  actorRole: UserRole,
): Promise<ContributionSummary> {
  const [existing] = await db
    .select()
    .from(contributions)
    .where(eq(contributions.id, contributionId))
    .limit(1)

  if (!existing) throw ApiError.notFound("অবদানের তথ্য খুঁজে পাওয়া যায়নি।")

  assertResourceOwnership({
    ownerUserId: existing.submittedByUserId,
    actorUserId,
    actorRole,
  })

  if (!EDITABLE_STATUSES.has(existing.status)) {
    throw ApiError.conflict("এই অবস্থায় অবদান প্রত্যাহার করা যাবে না।")
  }

  const [updated] = await db
    .update(contributions)
    .set({
      status: "WITHDRAWN",
      version: existing.version + 1,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(contributions.id, contributionId),
        eq(contributions.version, existing.version),
      ),
    )
    .returning()

  if (!updated) throw ApiError.conflict("অবদানটি ইতিমধ্যে পরিবর্তিত হয়েছে।")
  return toContributionSummary(updated)
}

export async function moderateContribution(
  db: Database,
  options: {
    contributionId: string
    expectedVersion: number
    moderatorUserId: string
    decision: "APPROVED" | "REJECTED" | "NEEDS_REVISION"
    reason: string
  },
) {
  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(contributions)
      .where(eq(contributions.id, options.contributionId))
      .limit(1)

    if (!existing) throw ApiError.notFound("অবদানের তথ্য খুঁজে পাওয়া যায়নি।")
    if (existing.submittedByUserId === options.moderatorUserId) {
      throw ApiError.forbidden("নিজের জমা দেওয়া অবদান অনুমোদন করা যাবে না।")
    }
    if (existing.status === "WITHDRAWN" || existing.status === "APPROVED") {
      throw ApiError.conflict("এই অবদানের অবস্থা আর পরিবর্তন করা যাবে না।")
    }

    const [updated] = await tx
      .update(contributions)
      .set({
        status: options.decision,
        version: existing.version + 1,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(contributions.id, options.contributionId),
          eq(contributions.version, options.expectedVersion),
        ),
      )
      .returning()

    if (!updated) {
      throw ApiError.conflict(
        "অবদানটি ইতিমধ্যে হালনাগাদ হয়েছে (সংস্করণ দ্বন্দ্ব)।",
      )
    }

    if (options.decision === "APPROVED") {
      await tx
        .update(stagedRevisions)
        .set({ appliedAt: new Date() })
        .where(eq(stagedRevisions.contributionId, options.contributionId))
    }

    await tx.insert(moderationDecisions).values({
      entityType: "contribution",
      entityId: options.contributionId,
      moderatorUserId: options.moderatorUserId,
      decision: options.decision,
      reason: options.reason,
    })

    await tx.insert(auditEvents).values({
      actorUserId: options.moderatorUserId,
      action: `CONTRIBUTION_${options.decision}`,
      entityType: "contribution",
      entityId: options.contributionId,
    })

    return updated
  })
}
