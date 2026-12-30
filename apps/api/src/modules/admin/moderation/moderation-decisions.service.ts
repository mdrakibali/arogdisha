import { and, eq, isNull } from "drizzle-orm"

import type { Database } from "../../../db"
import {
  auditEvents,
  contributions,
  moderationDecisions,
  reviews,
  stagedRevisions,
} from "../../../db/schema"
import type { AuthUser } from "../../../types/env"
import { ApiError } from "../../../utils/apiError"
import { applyContributionRevision } from "../../contributions/contribution-approval.service"
import { toContributionSummary } from "../../contributions/contributions.dto"
import { notifyUsers } from "../../notifications/notifications.service"
import { executeVerificationDecision } from "../verification/admin-verification.service"
import { assertReviewTargetPublished } from "../../reviews/reviews.service"
import {
  assertModerator,
  contributionScope,
  reviewScope,
} from "./moderation-scope"

const DECISION_NOTICE = {
  APPROVED: "ধন্যবাদ! আপনার দেওয়া তথ্য প্রকাশিত হয়েছে।",
  REJECTED: "আপনার দেওয়া একটি তথ্য প্রকাশ করা যায়নি। কারণ দেখে নিন।",
  NEEDS_REVISION: "আপনার দেওয়া একটি তথ্যে সংশোধন দরকার।",
}

export async function moderateReview(
  db: Database,
  actor: AuthUser,
  options: {
    id: string
    decision: "APPROVED" | "REJECTED"
    reason: string
    expectedUpdatedAt: string
    redactedComment?: string
    removeVisitContext?: boolean
  },
) {
  return db.transaction(async (tx) => {
    await assertModerator(tx, actor)
    const [existing] = await tx
      .select()
      .from(reviews)
      .where(
        and(
          eq(reviews.id, options.id),
          isNull(reviews.deletedAt),
          reviewScope(tx, actor),
        ),
      )
      .for("update")
    if (!existing) throw ApiError.notFound("রিভিউ খুঁজে পাওয়া যায়নি।")
    if (existing.authorUserId === actor.id)
      throw ApiError.forbidden("নিজের রিভিউ মডারেট করা যাবে না।")

    const reviewedAt =
      existing.updatedAt ?? existing.publishedAt ?? existing.createdAt
    if (Date.parse(options.expectedUpdatedAt) !== reviewedAt.getTime()) {
      throw ApiError.conflict("রিভিউটি ইতিমধ্যে পরিবর্তিত হয়েছে।")
    }
    const approve = options.decision === "APPROVED"
    if (
      (approve && existing.status !== "PENDING") ||
      existing.status === "REJECTED"
    ) {
      throw ApiError.conflict("এই অবস্থায় রিভিউটির সিদ্ধান্ত পরিবর্তন করা যাবে না।")
    }
    if (approve)
      await assertReviewTargetPublished(
        tx,
        existing.targetType,
        existing.targetId,
      )
    const updatedAt = new Date(Math.max(Date.now(), reviewedAt.getTime() + 1))
    const [updated] = await tx
      .update(reviews)
      .set({
        status: options.decision,
        publishedAt: approve ? updatedAt : null,
        redactedComment: approve ? options.redactedComment : undefined,
        visitContext: approve && options.removeVisitContext ? null : undefined,
        updatedAt,
      })
      .where(eq(reviews.id, options.id))
      .returning({ id: reviews.id, status: reviews.status })
    if (!updated) throw ApiError.conflict("রিভিউটি ইতিমধ্যে পরিবর্তিত হয়েছে।")

    await recordDecision(
      tx,
      actor.id,
      "review",
      options.id,
      options.decision,
      options.reason,
    )
    await notifyUsers(tx, [existing.authorUserId], {
      title: approve
        ? "আপনার রিভিউ প্রকাশিত হয়েছে। ধন্যবাদ!"
        : "আপনার একটি রিভিউ প্রকাশ করা যায়নি। কারণ দেখে নিন।",
      href: "/account/reviews",
    })
    return { ...updated, updatedAt: updatedAt.toISOString() }
  })
}

export async function moderateContribution(
  db: Database,
  actor: AuthUser,
  options: {
    id: string
    expectedVersion: number
    sourceId?: string
    markVerified?: boolean
    decision: "APPROVED" | "REJECTED" | "NEEDS_REVISION"
    reason: string
  },
) {
  return db.transaction(async (tx) => {
    await assertModerator(tx, actor)
    const [existing] = await tx
      .select()
      .from(contributions)
      .where(
        and(eq(contributions.id, options.id), contributionScope(tx, actor)),
      )
      .for("update")
    if (!existing) throw ApiError.notFound("অবদানের তথ্য খুঁজে পাওয়া যায়নি।")
    if (existing.submittedByUserId === actor.id)
      throw ApiError.forbidden("নিজের অবদান মডারেট করা যাবে না।")
    if (
      existing.status !== "PENDING" ||
      existing.version !== options.expectedVersion
    ) {
      throw ApiError.conflict(
        "অবদানটি ইতিমধ্যে হালনাগাদ হয়েছে বা সিদ্ধান্তের জন্য অপেক্ষমাণ নয়।",
      )
    }

    const updatedAt = new Date()
    if (options.decision === "APPROVED") {
      const [revision] = await tx
        .select()
        .from(stagedRevisions)
        .where(
          and(
            eq(stagedRevisions.contributionId, options.id),
            isNull(stagedRevisions.appliedAt),
          ),
        )
        .for("update")
      if (!revision)
        throw ApiError.conflict(
          "প্রয়োগ করার জন্য অমীমাংসিত সংশোধন খুঁজে পাওয়া যায়নি।",
        )
      const applied = await applyContributionRevision(
        tx,
        existing,
        revision,
        actor.id,
        options.sourceId,
      )
      if (options.markVerified)
        for (const record of applied)
          await executeVerificationDecision(tx, actor, {
            ...record,
            verificationStatus: "VERIFIED",
            sourceId: options.sourceId,
            reason: options.reason,
          })
      await tx
        .update(stagedRevisions)
        .set({ appliedAt: updatedAt })
        .where(eq(stagedRevisions.id, revision.id))
    }

    const [updated] = await tx
      .update(contributions)
      .set({
        status: options.decision,
        version: existing.version + 1,
        updatedAt,
      })
      .where(eq(contributions.id, options.id))
      .returning()
    if (!updated) throw ApiError.conflict("অবদানটি ইতিমধ্যে পরিবর্তিত হয়েছে।")

    await recordDecision(
      tx,
      actor.id,
      "contribution",
      options.id,
      options.decision,
      options.reason,
    )
    await notifyUsers(tx, [existing.submittedByUserId], {
      title: DECISION_NOTICE[options.decision],
      href: "/account/contributions",
    })
    return toContributionSummary(updated)
  })
}

async function recordDecision(
  tx: Pick<Database, "insert">,
  actorUserId: string,
  entityType: "review" | "contribution",
  entityId: string,
  decision: string,
  reason: string,
) {
  await tx.insert(moderationDecisions).values({
    entityType,
    entityId,
    moderatorUserId: actorUserId,
    decision,
    reason,
  })
  await tx.insert(auditEvents).values({
    actorUserId,
    entityType,
    entityId,
    action: `${entityType.toUpperCase()}_${decision}`,
  })
}
