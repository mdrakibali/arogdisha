import { and, desc, eq, inArray } from "drizzle-orm"
import { z } from "zod"

import type { Database } from "../../db"
import { auditEvents, contributions, stagedRevisions } from "../../db/schema"
import type { AuthUser } from "../../types/env"
import { ApiError } from "../../utils/apiError"
import { assertAdmin } from "../../middleware/authorization"
import { getContributionCurrentValues } from "../admin/moderation/contribution-current-values"
import { notifyUsers } from "../notifications/notifications.service"
import { applyContributionRevision } from "./contribution-approval.service"
import { getPublishedTargetVersion } from "./contribution-target.service"
import { toContributionSummary } from "./contributions.dto"

/** What was published without an admin, because people agreed or time passed. */
export const UNATTENDED_ACTIONS = [
  "CONTRIBUTION_COMMUNITY_APPROVED",
  "CONTRIBUTION_AUTO_APPROVED",
] as const

const TargetSchema = z.object({
  targetEntityType: z.enum([
    "doctor_chamber",
    "clinic_diagnostic",
    "hospital",
    "pharmacy",
  ]),
  targetEntityId: z.string(),
})

const UndoRecordSchema = z.object({
  previous: z.record(z.string(), z.unknown()),
  version: z.number().int(),
})

type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0]

/** Publishes a change and keeps the old values, so an admin can undo it. */
export async function publishUnattended(
  tx: Transaction,
  proposal: typeof contributions.$inferSelect,
  revision: typeof stagedRevisions.$inferSelect,
  record: {
    action: (typeof UNATTENDED_ACTIONS)[number]
    actorUserId: string | null
    votes?: number
  },
) {
  const target = TargetSchema.safeParse(proposal).data
  if (!target) throw ApiError.conflict("এই তথ্য অ্যাডমিন ছাড়া প্রকাশ করা যায় না।")
  const { targetEntityType: kind, targetEntityId: id } = target
  const current = await getContributionCurrentValues(
    tx,
    kind,
    id,
    revision.baseVersion,
  )
  const keys = Object.keys(
    z.record(z.string(), z.unknown()).parse(revision.proposedPayload),
  )
  await applyContributionRevision(
    tx,
    proposal,
    revision,
    record.actorUserId ?? proposal.submittedByUserId,
  )
  const now = new Date()
  await tx
    .update(stagedRevisions)
    .set({ appliedAt: now })
    .where(eq(stagedRevisions.id, revision.id))
  await tx
    .update(contributions)
    .set({ status: "APPROVED", version: proposal.version + 1, updatedAt: now })
    .where(eq(contributions.id, proposal.id))
  await tx.insert(auditEvents).values({
    actorUserId: record.actorUserId,
    entityType: "contribution",
    entityId: proposal.id,
    action: record.action,
    metadata: {
      targetType: kind,
      targetId: id,
      votes: record.votes,
      previous: Object.fromEntries(
        keys.map((key) => [key, current?.[key] ?? null]),
      ),
      version: revision.baseVersion + 1,
    },
  })
}

/** Puts the old values back, unless the record changed again in between. */
export async function undoUnattended(
  db: Database,
  actor: AuthUser,
  contributionId: string,
) {
  assertAdmin(actor)
  return db.transaction(async (tx) => {
    const [proposal] = await tx
      .select()
      .from(contributions)
      .where(eq(contributions.id, contributionId))
      .for("update")
    if (!proposal) throw ApiError.notFound("অবদানের তথ্য খুঁজে পাওয়া যায়নি।")
    const [event] = await tx
      .select({ metadata: auditEvents.metadata })
      .from(auditEvents)
      .where(
        and(
          eq(auditEvents.entityType, "contribution"),
          eq(auditEvents.entityId, contributionId),
          inArray(auditEvents.action, [...UNATTENDED_ACTIONS]),
        ),
      )
      .orderBy(desc(auditEvents.createdAt))
      .limit(1)
    const [revision] = await tx
      .select()
      .from(stagedRevisions)
      .where(eq(stagedRevisions.contributionId, contributionId))
    const before = UndoRecordSchema.safeParse(event?.metadata).data
    const target = TargetSchema.safeParse(proposal).data
    const version =
      target &&
      (await getPublishedTargetVersion(
        tx,
        target.targetEntityType,
        target.targetEntityId,
      ))
    if (
      proposal.status !== "APPROVED" ||
      !before ||
      !revision ||
      !target ||
      version !== before.version
    )
      throw ApiError.conflict(
        "এর পরে তথ্যটি আবার বদলেছে, তাই এক চাপে ফেরানো যাবে না। রেকর্ডটি খুলে ঠিক করুন।",
      )
    await applyContributionRevision(
      tx,
      proposal,
      {
        ...revision,
        proposedPayload: before.previous,
        baseVersion: before.version,
      },
      actor.id,
    )
    const [updated] = await tx
      .update(contributions)
      .set({
        status: "REJECTED",
        version: proposal.version + 1,
        updatedAt: new Date(),
      })
      .where(eq(contributions.id, contributionId))
      .returning()
    await tx.insert(auditEvents).values({
      actorUserId: actor.id,
      entityType: "contribution",
      entityId: contributionId,
      action: "CONTRIBUTION_UNDONE",
    })
    await notifyUsers(tx, [proposal.submittedByUserId], {
      title: "আপনার দেওয়া একটি তথ্য অ্যাডমিন সরিয়ে আগেরটা ফিরিয়ে এনেছেন।",
      href: "/account/contributions",
    })
    return toContributionSummary(updated!)
  })
}
