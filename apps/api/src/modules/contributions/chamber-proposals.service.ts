import {
  CorrectionPayloadSchemas,
  type ChamberProposal,
  type ProposalVoteInput,
} from "@arogdisha/contracts"
import { and, asc, count, eq, inArray, isNull, ne, sql } from "drizzle-orm"

import type { Database } from "../../db"
import {
  contributions,
  contributionVotes,
  doctorChambers,
  doctors,
  moderationDecisions,
  stagedRevisions,
  users,
} from "../../db/schema"
import { ApiError } from "../../utils/apiError"
import { notifyUsers } from "../notifications/notifications.service"
import { publishUnattended } from "./unattended-publish.service"

/** Other people who must agree before a new time shows without an admin. */
const VOTES_NEEDED = 2
/** This many approvals by an admin, or being one, needs one less. */
const TRUSTED_APPROVALS = 5
/** A new account cannot vote, so one person cannot open three in an evening. */
const VOTER_MIN_AGE_DAYS = 3

/**
 * Only days and times can go public this way. Phone numbers, names, degrees and
 * fees wait for an admin: a broker could swap in their own number.
 */
function timeOnlySlots(payload: unknown) {
  const patch = CorrectionPayloadSchemas.doctor_chamber.safeParse(payload)
  if (!patch.success || Object.keys(patch.data).join() !== "slots") return null
  return patch.data.slots ?? null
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
      throw ApiError.conflict("প্রস্তাবটি ইতিমধ্যে বদলে গেছে। পেজটি আবার খুলুন।")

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
      throw ApiError.conflict("এই প্রস্তাবটি অ্যাডমিন দেখবেন।")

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
    // One "no" is enough to leave the decision to an admin.
    if (agreed < votes.length || agreed < needed)
      return { published: false, agreed }

    await publishUnattended(tx, proposal, revision, {
      action: "CONTRIBUTION_COMMUNITY_APPROVED",
      actorUserId: userId,
      votes: agreed,
    })
    await notifyUsers(tx, [proposal.submittedByUserId], {
      title: "স্থানীয়রা নিশ্চিত করেছেন। আপনার জানানো সময় এখন প্রকাশিত।",
      href: "/account/contributions",
    })
    return { published: true, agreed }
  })
}
