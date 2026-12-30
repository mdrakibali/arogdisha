import {
  ContributionSubmissionSchema,
  type ContributionDetail,
  type ContributionSummary,
  type ContributionUpdate,
  type UserRole,
} from "@arogdisha/contracts"
import { and, eq, isNull } from "drizzle-orm"

import type { Database } from "../../db"
import { contributions, stagedRevisions } from "../../db/schema"
import { assertResourceOwnership } from "../../middleware/ownership"
import { ApiError } from "../../utils/apiError"
import { buildPaginationMeta, getPaginationParams } from "../../utils/paginate"
import { notifyStaff } from "../notifications/notifications.service"
import { currentContributionTargetVersion } from "./contribution-target.service"
import {
  toContributionDetail,
  toContributionSummary,
} from "./contributions.dto"
import {
  findContributionAndRevision,
  listContributionDecisions,
  queryMyContributionsPage,
} from "./contributions.repository"
import type { MyContributionsQuery } from "./contributions.validation"
import { validateNewContribution } from "./new-contribution.service"

const EDITABLE_STATUSES = new Set(["DRAFT", "PENDING", "NEEDS_REVISION"])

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
  db: Pick<Database, "select">,
  contributionId: string,
  actorUserId: string,
  actorRole: UserRole,
): Promise<ContributionDetail> {
  const found = await findContributionAndRevision(db, contributionId)
  if (!found) throw ApiError.notFound("জমা দেওয়া তথ্য খুঁজে পাওয়া যায়নি।")

  assertResourceOwnership({
    ownerUserId: found.row.submittedByUserId,
    actorUserId,
    actorRole,
  })

  const { row, revision } = found
  return toContributionDetail(
    row,
    revision,
    await currentContributionTargetVersion(db, row),
    await listContributionDecisions(db, row.id),
  )
}

export async function updateMyContribution(
  db: Database,
  contributionId: string,
  actorUserId: string,
  actorRole: UserRole,
  input: ContributionUpdate,
): Promise<ContributionDetail> {
  return db.transaction(async (tx) => {
    const [existing] = await tx
      .select()
      .from(contributions)
      .where(eq(contributions.id, contributionId))
      .limit(1)

    if (!existing) throw ApiError.notFound("জমা দেওয়া তথ্য খুঁজে পাওয়া যায়নি।")

    assertResourceOwnership({
      ownerUserId: existing.submittedByUserId,
      actorUserId,
      actorRole,
    })

    if (!EDITABLE_STATUSES.has(existing.status)) {
      throw ApiError.conflict(
        "অনুমোদিত, বাতিল বা তুলে নেওয়া তথ্য এডিট করা যাবে না।",
      )
    }

    if (input.proposedPayload) {
      const proposal = ContributionSubmissionSchema.safeParse({
        category: existing.category,
        targetEntityType: existing.targetEntityType ?? undefined,
        targetEntityId: existing.targetEntityId ?? undefined,
        proposedPayload: input.proposedPayload,
      })
      if (!proposal.success) throw ApiError.badRequest("প্রস্তাবিত তথ্য সঠিক নয়।")
      if (!existing.targetEntityId) {
        await validateNewContribution(
          tx,
          existing.category,
          input.proposedPayload,
        )
      }
    }

    if (
      input.expectedVersion !== undefined &&
      input.expectedVersion !== existing.version
    )
      throw ApiError.conflict("তথ্যটি ইতিমধ্যে পরিবর্তিত হয়েছে।")
    if (
      input.baseVersion !== undefined &&
      input.baseVersion !==
        (await currentContributionTargetVersion(tx, existing))
    )
      throw ApiError.conflict("সংশ্লিষ্ট রেকর্ড ইতিমধ্যে পরিবর্তিত হয়েছে।")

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

    if (!updated) throw ApiError.conflict("তথ্যটি ইতিমধ্যে পরিবর্তিত হয়েছে।")

    if (input.proposedPayload) {
      const [revision] = await tx
        .update(stagedRevisions)
        .set({
          baseVersion: input.baseVersion,
          proposedPayload: input.proposedPayload,
          diffSummary: { changedFields: Object.keys(input.proposedPayload) },
        })
        .where(
          and(
            eq(stagedRevisions.contributionId, contributionId),
            isNull(stagedRevisions.appliedAt),
          ),
        )
        .returning({ id: stagedRevisions.id })
      if (!revision)
        throw ApiError.conflict("এডিটের জন্য প্রস্তাবিত সংশোধন খুঁজে পাওয়া যায়নি।")
    }

    // An edit of something that already waits is not news.
    if (existing.status !== "PENDING")
      await notifyStaff(tx, "submissions", actorUserId)
    return getMyContributionById(tx, contributionId, actorUserId, actorRole)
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

  if (!existing) throw ApiError.notFound("জমা দেওয়া তথ্য খুঁজে পাওয়া যায়নি।")

  assertResourceOwnership({
    ownerUserId: existing.submittedByUserId,
    actorUserId,
    actorRole,
  })

  if (!EDITABLE_STATUSES.has(existing.status)) {
    throw ApiError.conflict("এই অবস্থায় তথ্যটি তুলে নেওয়া যাবে না।")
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

  if (!updated) throw ApiError.conflict("তথ্যটি ইতিমধ্যে পরিবর্তিত হয়েছে।")
  return toContributionSummary(updated)
}
