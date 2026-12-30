import { and, asc, eq, isNull, sql, type SQLWrapper } from "drizzle-orm"

import type { Database } from "../../db"
import {
  auditEvents,
  contributions,
  contributionVotes,
  moderationDecisions,
  reviews,
  stagedRevisions,
  users,
} from "../../db/schema"
import { logger } from "../../utils/logger"
import { needsHumanReader } from "../../utils/safe-text"
import {
  notifyStaff,
  notifyUsers,
} from "../notifications/notifications.service"
import { assertReviewTargetPublished } from "../reviews/reviews.service"
import { publishUnattended } from "./unattended-publish.service"

/** An admin has this long to decide. */
const WAIT_DAYS = 3
/** Accounts this young when they wrote always wait for an admin. */
const ACCOUNT_AGE_DAYS = 3
/** At most this many of each kind publish in one hour. */
const BATCH = 100
/** Held texts stay in this list, so it is longer than the batch. */
const LOOK_AT = 1000

const waitedEnough = (since: SQLWrapper) => sql`
  ${since} <= now() - make_interval(days => ${WAIT_DAYS}::int)
  and ${users.createdAt} <= ${since} - make_interval(days => ${ACCOUNT_AGE_DAYS}::int)`

/** Something an admin once sent back or rejected never publishes by itself. */
const neverJudged = (type: "review" | "contribution", id: SQLWrapper) => sql`
  not exists (select 1 from ${moderationDecisions}
    where ${moderationDecisions.entityType} = ${type}
      and ${moderationDecisions.entityId} = ${id})`

/**
 * Only days and hours. Phone numbers, addresses, fees, names and new records
 * wait for an admin however long it takes: a broker could use them.
 */
const onlyTimes = sql`case ${contributions.targetEntityType}
  when 'doctor_chamber' then ${stagedRevisions.proposedPayload} ? 'slots'
    and ${stagedRevisions.proposedPayload} - 'slots' = '{}'::jsonb
  when 'clinic_diagnostic' then ${stagedRevisions.proposedPayload} ? 'openingHours'
    and ${stagedRevisions.proposedPayload} - 'openingHours' = '{}'::jsonb
  when 'hospital' then ${stagedRevisions.proposedPayload} ? 'openingHours'
    and ${stagedRevisions.proposedPayload} - 'openingHours' = '{}'::jsonb
  when 'pharmacy' then ${stagedRevisions.proposedPayload} ? 'openingHours'
    and ${stagedRevisions.proposedPayload} - 'openingHours' = '{}'::jsonb
  else false end`

const nobodyDisagreed = sql`not exists (select 1 from ${contributionVotes}
  where ${contributionVotes.contributionId} = ${contributions.id}
    and ${contributionVotes.contributionVersion} = ${contributions.version}
    and not ${contributionVotes.agrees})`

async function publishTimes(db: Database) {
  const due = and(
    eq(contributions.status, "PENDING"),
    eq(users.status, "ACTIVE"),
    waitedEnough(
      sql`coalesce(${contributions.updatedAt}, ${contributions.createdAt})`,
    ),
    neverJudged("contribution", contributions.id),
    isNull(stagedRevisions.appliedAt),
    onlyTimes,
    nobodyDisagreed,
  )
  const waiting = (executor: Pick<Database, "select">) =>
    executor
      .select({ proposal: contributions, revision: stagedRevisions })
      .from(contributions)
      .innerJoin(users, eq(users.id, contributions.submittedByUserId))
      .innerJoin(
        stagedRevisions,
        eq(stagedRevisions.contributionId, contributions.id),
      )
  const rows = await waiting(db)
    .where(due)
    .orderBy(asc(contributions.createdAt))
    .limit(LOOK_AT)
  const harmless = rows.filter(({ revision }) => {
    const hours: unknown = Object(revision.proposedPayload).openingHours
    return typeof hours !== "string" || !needsHumanReader(hours)
  })
  return publishEach(harmless.slice(0, BATCH), ({ proposal: { id } }) =>
    db.transaction(async (tx) => {
      const [row] = await waiting(tx)
        .where(and(due, eq(contributions.id, id)))
        .for("update", { of: contributions })
      // An edit restarts the three days, so this is still the text checked above.
      if (!row) return false
      const { proposal, revision } = row
      await publishUnattended(tx, proposal, revision, {
        action: "CONTRIBUTION_AUTO_APPROVED",
        actorUserId: null,
      })
      await notifyUsers(tx, [proposal.submittedByUserId], {
        title: "ধন্যবাদ! আপনার দেওয়া তথ্য প্রকাশিত হয়েছে।",
        href: "/account/contributions",
      })
      return true
    }),
  )
}

async function publishReviews(db: Database) {
  const due = and(
    eq(reviews.status, "PENDING"),
    isNull(reviews.deletedAt),
    eq(users.status, "ACTIVE"),
    waitedEnough(sql`coalesce(${reviews.updatedAt}, ${reviews.createdAt})`),
    neverJudged("review", reviews.id),
  )
  const waiting = (executor: Pick<Database, "select">) =>
    executor
      .select({ review: reviews })
      .from(reviews)
      .innerJoin(users, eq(users.id, reviews.authorUserId))
  const rows = await waiting(db)
    .where(due)
    .orderBy(asc(reviews.createdAt))
    .limit(LOOK_AT)
  const harmless = rows.filter(
    ({ review }) =>
      !needsHumanReader(
        `${review.comment ?? ""}\n${review.visitContext ?? ""}`,
      ),
  )
  return publishEach(harmless.slice(0, BATCH), ({ review: { id } }) =>
    db.transaction(async (tx) => {
      const [row] = await waiting(tx)
        .where(and(due, eq(reviews.id, id)))
        .for("update", { of: reviews })
      if (!row) return false
      const { review } = row
      await assertReviewTargetPublished(tx, review.targetType, review.targetId)
      const now = new Date()
      await tx
        .update(reviews)
        .set({ status: "APPROVED", publishedAt: now, updatedAt: now })
        .where(eq(reviews.id, id))
      await tx.insert(auditEvents).values({
        entityType: "review",
        entityId: id,
        action: "REVIEW_AUTO_APPROVED",
      })
      await notifyUsers(tx, [review.authorUserId], {
        title: "আপনার রিভিউ প্রকাশিত হয়েছে। ধন্যবাদ!",
        href: "/account/reviews",
      })
      return true
    }),
  )
}

/** One record that cannot be published must not hold back the others. */
async function publishEach<Row>(
  rows: readonly Row[],
  publish: (row: Row) => Promise<boolean>,
) {
  let published = 0
  for (const row of rows) {
    try {
      if (await publish(row)) published += 1
    } catch (error) {
      logger.warn("Waiting record left for an admin", {
        reason: error instanceof Error ? error.name : "UNKNOWN",
      })
    }
  }
  return published
}

/** Runs every hour. Publishes what nobody decided on in time. */
export async function publishWaiting(db: Database) {
  const contributionCount = await publishTimes(db)
  const reviewCount = await publishReviews(db)
  if (contributionCount) await notifyStaff(db, "auto-submissions")
  if (reviewCount) await notifyStaff(db, "auto-reviews")
  return { contributions: contributionCount, reviews: reviewCount }
}
