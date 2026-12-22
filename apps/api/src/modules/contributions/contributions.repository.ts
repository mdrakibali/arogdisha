import type { ContributionDetail } from "@arogdisha/contracts"
import { and, asc, desc, eq, inArray, sql, type SQL } from "drizzle-orm"

import type { Database } from "../../db"
import {
  contributions,
  moderationDecisions,
  stagedRevisions,
} from "../../db/schema"
import type { MyContributionsQuery } from "./contributions.validation"

export async function queryMyContributionsPage(
  db: Database,
  actorUserId: string,
  query: MyContributionsQuery,
  limit: number,
  offset: number,
) {
  const conditions: SQL[] = [eq(contributions.submittedByUserId, actorUserId)]
  if (query.status) conditions.push(eq(contributions.status, query.status))
  if (query.category)
    conditions.push(eq(contributions.category, query.category))

  const whereClause = and(...conditions)
  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(contributions)
    .where(whereClause)

  const rows = await db
    .select()
    .from(contributions)
    .where(whereClause)
    .orderBy(desc(contributions.createdAt), asc(contributions.id))
    .limit(limit)
    .offset(offset)

  return { total: countRow?.count ?? 0, rows }
}

export async function findContributionAndRevision(
  db: Pick<Database, "select">,
  contributionId: string,
) {
  const [row] = await db
    .select()
    .from(contributions)
    .where(eq(contributions.id, contributionId))
    .limit(1)

  if (!row) return null

  const [revision] = await db
    .select()
    .from(stagedRevisions)
    .where(eq(stagedRevisions.contributionId, row.id))
    .limit(1)

  return { row, revision: revision ?? null }
}

export async function listContributionDecisions(
  db: Pick<Database, "select">,
  contributionId: string,
): Promise<ContributionDetail["moderationHistory"]> {
  const rows = await db
    .select({
      decision: moderationDecisions.decision,
      reason: moderationDecisions.reason,
      createdAt: moderationDecisions.createdAt,
    })
    .from(moderationDecisions)
    .where(
      and(
        eq(moderationDecisions.entityType, "contribution"),
        eq(moderationDecisions.entityId, contributionId),
        inArray(moderationDecisions.decision, [
          "APPROVED",
          "REJECTED",
          "NEEDS_REVISION",
        ]),
      ),
    )
    .orderBy(desc(moderationDecisions.createdAt), desc(moderationDecisions.id))

  return rows.flatMap(({ decision, reason, createdAt }) => {
    if (
      decision !== "APPROVED" &&
      decision !== "REJECTED" &&
      decision !== "NEEDS_REVISION"
    )
      return []
    return [{ decision, reason, createdAt: createdAt.toISOString() }]
  })
}
