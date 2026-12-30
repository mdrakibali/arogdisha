import {
  CorrectionPayloadSchemas,
  type ChamberProposal,
  type ProposalVoteInput,
} from "@arogdisha/contracts"
import { and, asc, count, eq, inArray, isNull, ne, sql } from "drizzle-orm"

import type { Database } from "../../db"
import {
  auditEvents,
  contributions,
  contributionVotes,
  doctorChambers,
  doctors,
  informationSources,
  moderationDecisions,
  stagedRevisions,
  users,
} from "../../db/schema"
import { ApiError } from "../../utils/apiError"
import { notifyUsers } from "../notifications/notifications.service"
import { getContributionCurrentValues } from "../admin/moderation/contribution-current-values"
import { applyContributionRevision } from "./contribution-approval.service"

/** Other people who must agree before a new time shows without a moderator. */
const VOTES_NEEDED = 2
/** This many moderator approvals, or a role an admin gave, needs one less. */
const TRUSTED_APPROVALS = 5
/** A new account cannot vote, so one person cannot open three in an evening. */
const VOTER_MIN_AGE_DAYS = 3

/**
 * Only days and times can go public this way. Phone numbers, names, degrees and
 * fees wait for a moderator: a broker could swap in their own number.
 */
function timeOnlySlots(payload: unknown) {
  const patch = CorrectionPayloadSchemas.doctor_chamber.safeParse(payload)
  if (!patch.success || Object.keys(patch.data).join() !== "slots") return null
  return patch.data.slots ?? null
}

const COMMUNITY_NOTE = "সময় স্থানীয়দের জানানো"

/** The phone number still comes from the old source, so both are named. */
async function creditCommunity(
  tx: Pick<Database, "select" | "insert" | "update">,
  chamberId: string,
) {
  const [current] = await tx
    .select({
      name: informationSources.name,
      url: informationSources.sourceUrl,
    })
    .from(doctorChambers)
    .innerJoin(
      informationSources,
      eq(informationSources.id, doctorChambers.sourceId),
    )
    .where(eq(doctorChambers.id, chamberId))
  if (current?.name.endsWith(COMMUNITY_NOTE)) return
  const [source] = await tx
    .insert(informationSources)
    .values({
      name: current ? `${current.name}; ${COMMUNITY_NOTE}` : COMMUNITY_NOTE,
      sourceType: "FIELD_VERIFICATION",
      sourceUrl: current?.url,
    })
    .returning({ id: informationSources.id })
  await tx
    .update(doctorChambers)
    .set({ sourceId: source!.id })
    .where(eq(doctorChambers.id, chamberId))
}

async function votesNeeded(
  db: Pick<Database, "select">,
  submitterIds: readonly string[],
) {
  if (!submitterIds.length) return () => VOTES_NEEDED
  const rows = await db
    .select({
      userId: users.id,
      role: users.role,
      approvals: count(moderationDecisions.id),
    })
    .from(users)
    .leftJoin(contributions, eq(contributions.submittedByUserId, users.id))
    .leftJoin(
      moderationDecisions,
      and(
        eq(moderationDecisions.entityType, "contribution"),
        eq(moderationDecisions.entityId, contributions.id),
        eq(moderationDecisions.decision, "APPROVED"),
      ),
    )
    .where(inArray(users.id, [...submitterIds]))
    .groupBy(users.id)
  const trusted = new Set(
    rows
      .filter(
        (row) => row.role !== "USER" || row.approvals >= TRUSTED_APPROVALS,
      )
      .map((row) => row.userId),
  )
  return (userId: string) =>
    trusted.has(userId) ? VOTES_NEEDED - 1 : VOTES_NEEDED
}

export async function listChamberProposals(
  db: Database,
  doctorId: string,
): Promise<ChamberProposal[]> {
  const rows = await db
    .select({
      id: contributions.id,
      version: contributions.version,
      chamberId: doctorChambers.id,
      submitterId: contributions.submittedByUserId,
      payload: stagedRevisions.proposedPayload,
      agreed: sql<number>`(select count(*)::int from ${contributionVotes}
        where ${contributionVotes.contributionId} = ${contributions.id}
          and ${contributionVotes.contributionVersion} = ${contributions.version}
          and ${contributionVotes.agrees})`,
    })
    .from(contributions)
    .innerJoin(
      stagedRevisions,
      and(
        eq(stagedRevisions.contributionId, contributions.id),
        isNull(stagedRevisions.appliedAt),
      ),
    )
    .innerJoin(
      doctorChambers,
      and(
        eq(doctorChambers.id, contributions.targetEntityId),
        // A proposal written against older data can no longer be applied.
        eq(doctorChambers.version, stagedRevisions.baseVersion),
        eq(doctorChambers.isActive, true),
      ),
    )
    .innerJoin(doctors, eq(doctors.id, doctorChambers.doctorId))
    .where(
      and(
        eq(doctors.id, doctorId),
        eq(doctors.publicationStatus, "PUBLISHED"),
        isNull(doctors.deletedAt),
        eq(contributions.targetEntityType, "doctor_chamber"),
        eq(contributions.status, "PENDING"),
      ),
    )
    .orderBy(asc(contributions.createdAt))
    .limit(20)
  const needed = await votesNeeded(db, [
    ...new Set(rows.map((row) => row.submitterId)),
  ])
  return rows.map(({ submitterId, payload, ...row }) => ({
    ...row,
    slots: timeOnlySlots(payload),
    needed: needed(submitterId),
  }))
}

export async function voteOnProposal(
  db: Database,
  userId: string,
  contributionId: string,
  input: ProposalVoteInput,
) {
  return db.transaction(async (tx) => {
    const [proposal] = await tx
      .select()
      .from(contributions)
      .where(eq(contributions.id, contributionId))
      .for("update")
    if (!proposal) throw ApiError.notFound("প্রস্তাবটি খুঁজে পাওয়া যায়নি।")
    if (proposal.submittedByUserId === userId)
      throw ApiError.forbidden("নিজের প্রস্তাবে মতামত দেওয়া যায় না।")
    if (
      proposal.status !== "PENDING" ||
      proposal.version !== input.expectedVersion
    )
      throw ApiError.conflict("প্রস্তাবটি ইতিমধ্যে বদলে গেছে। পাতাটি আবার খুলুন।")

    const [voter] = await tx
      .select({
        settled: sql<boolean>`${users.createdAt} <= now() - make_interval(days => ${VOTER_MIN_AGE_DAYS}::int)`,
      })
      .from(users)
      .where(eq(users.id, userId))
    if (!voter?.settled)
      throw ApiError.forbidden("নতুন অ্যাকাউন্ট থেকে ৩ দিন পর মতামত দেওয়া যাবে।")

    const [revision] = await tx
      .select()
      .from(stagedRevisions)
      .where(
        and(
          eq(stagedRevisions.contributionId, contributionId),
          isNull(stagedRevisions.appliedAt),
        ),
      )
      .for("update")
    if (
      !revision ||
      !proposal.targetEntityId ||
      proposal.targetEntityType !== "doctor_chamber" ||
      !timeOnlySlots(revision.proposedPayload)
    )
      throw ApiError.conflict("এই প্রস্তাবটি একজন মডারেটর দেখবেন।")

    const vote = {
      agrees: input.agrees,
      contributionVersion: proposal.version,
      createdAt: new Date(),
    }
    await tx
      .insert(contributionVotes)
      .values({ contributionId, userId, ...vote })
      .onConflictDoUpdate({
        target: [contributionVotes.contributionId, contributionVotes.userId],
        set: vote,
      })
    const votes = await tx
      .select({ agrees: contributionVotes.agrees })
      .from(contributionVotes)
      .where(
        and(
          eq(contributionVotes.contributionId, contributionId),
          eq(contributionVotes.contributionVersion, proposal.version),
          ne(contributionVotes.userId, proposal.submittedByUserId),
        ),
      )
    const agreed = votes.filter((item) => item.agrees).length
    const needed = (await votesNeeded(tx, [proposal.submittedByUserId]))(
      proposal.submittedByUserId,
    )
    // One "no" is enough to leave the decision to a moderator.
    if (agreed < votes.length || agreed < needed)
      return { published: false, agreed }

    const before = await getContributionCurrentValues(
      tx,
      "doctor_chamber",
      proposal.targetEntityId,
      revision.baseVersion,
    )
    await applyContributionRevision(tx, proposal, revision, userId)
    await creditCommunity(tx, proposal.targetEntityId)
    const now = new Date()
    await tx
      .update(stagedRevisions)
      .set({ appliedAt: now })
      .where(eq(stagedRevisions.id, revision.id))
    await tx
      .update(contributions)
      .set({
        status: "APPROVED",
        version: proposal.version + 1,
        updatedAt: now,
      })
      .where(eq(contributions.id, contributionId))
    await tx.insert(auditEvents).values({
      actorUserId: userId,
      entityType: "contribution",
      entityId: contributionId,
      action: "CONTRIBUTION_COMMUNITY_APPROVED",
      metadata: {
        chamberId: proposal.targetEntityId,
        votes: agreed,
        previousSlots: before?.slots ?? null,
      },
    })
    await notifyUsers(tx, [proposal.submittedByUserId], {
      title: "স্থানীয়রা নিশ্চিত করেছেন। আপনার জানানো সময় এখন প্রকাশিত।",
      href: "/account/contributions",
    })
    return { published: true, agreed }
  })
}
