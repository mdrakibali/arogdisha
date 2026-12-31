import type {
  AdminCommunityItem,
  AdminCommunityQuery,
} from "@arogdisha/contracts"
import { and, desc, eq, gt, inArray, sql } from "drizzle-orm"
import { unionAll } from "drizzle-orm/pg-core"

import type { Database } from "../../../db"
import { assertAdmin } from "../../../middleware/authorization"
import {
  auditEvents,
  communityPosts,
  communityReports,
  postComments,
  users,
} from "../../../db/schema"
import type { AuthUser } from "../../../types/env"
import { ApiError } from "../../../utils/apiError"
import {
  buildPaginationMeta,
  getPaginationParams,
} from "../../../utils/paginate"
import { notifyUsersOnce } from "../../notifications/notifications.service"

type Target = AdminCommunityItem["targetType"]

const tables = { post: communityPosts, comment: postComments }

function communityItems(db: Database, status?: AdminCommunityItem["status"]) {
  const fields = (target: Target) => {
    const table = tables[target]
    return {
      id: table.id,
      targetType: sql<Target>`${target}::text`.as("target_type"),
      kind: (target === "post"
        ? sql<AdminCommunityItem["kind"]>`${communityPosts.kind}::text`
        : sql<AdminCommunityItem["kind"]>`null::text`
      ).as("kind"),
      // A blood request may have no text, only its group, place and phone.
      body: (target === "post"
        ? sql<string>`concat_ws(E'\\n', nullif(concat_ws(', ', ${communityPosts.bloodGroup}::text, ${communityPosts.place}, ${communityPosts.contactPhone}), ''), nullif(${communityPosts.body}, ''))`
        : sql<string>`${postComments.body}`
      ).as("body"),
      authorName: users.name,
      status: table.status,
      createdAt: table.createdAt,
      reports: sql<number>`(
        select cast(count(*) as int) from ${communityReports}
        where ${communityReports.targetType} = ${target}
          and ${communityReports.targetId} = ${table.id}
      )`.as("reports"),
    }
  }
  return unionAll(
    db
      .select(fields("post"))
      .from(communityPosts)
      .innerJoin(users, eq(users.id, communityPosts.authorUserId))
      .where(status ? eq(communityPosts.status, status) : undefined),
    db
      .select(fields("comment"))
      .from(postComments)
      .innerJoin(users, eq(users.id, postComments.authorUserId))
      .where(status ? eq(postComments.status, status) : undefined),
  ).as("items")
}

export async function listCommunityForReview(
  db: Database,
  actor: AuthUser,
  query: AdminCommunityQuery,
) {
  assertAdmin(actor)
  const { page, limit, offset } = getPaginationParams(query)
  const items = communityItems(db, query.status)
  const whereClause =
    query.onlyReported === "yes" ? gt(items.reports, 0) : undefined
  const rows = await db
    .select()
    .from(items)
    .where(whereClause)
    .orderBy(desc(items.reports), desc(items.createdAt))
    .limit(limit)
    .offset(offset)
  const [count] = await db
    .select({ total: sql<number>`cast(count(*) as int)` })
    .from(items)
    .where(whereClause)
  const reportedIds = rows.filter((row) => row.reports > 0).map((row) => row.id)
  const reasonsByKey = new Map<
    string,
    Array<{ reason: NonNullable<AdminCommunityItem["reportReasons"]>[number]["reason"]; count: number }>
  >()
  if (reportedIds.length) {
    const reasonRows = await db
      .select({
        targetType: communityReports.targetType,
        targetId: communityReports.targetId,
        reason: communityReports.reason,
        count: sql<number>`cast(count(*) as int)`,
      })
      .from(communityReports)
      .where(inArray(communityReports.targetId, reportedIds))
      .groupBy(
        communityReports.targetType,
        communityReports.targetId,
        communityReports.reason,
      )
    for (const r of reasonRows) {
      const key = `${r.targetType}:${r.targetId}`
      const list = reasonsByKey.get(key) ?? []
      list.push({ reason: r.reason, count: r.count })
      reasonsByKey.set(key, list)
    }
    for (const list of reasonsByKey.values()) {
      list.sort((a, b) => b.count - a.count)
    }
  }
  return {
    items: rows.map((row) => ({
      ...row,
      reportReasons: reasonsByKey.get(`${row.targetType}:${row.id}`) ?? [],
      createdAt: row.createdAt.toISOString(),
    })),
    meta: buildPaginationMeta(count?.total ?? 0, page, limit),
  }
}

/** Posts and comments that readers held back and nobody has decided on. */
export async function countHeldCommunity(db: Database) {
  const held = await Promise.all(
    Object.values(tables).map((table) =>
      db.$count(table, eq(table.status, "PENDING")),
    ),
  )
  return held.reduce((sum, count) => sum + count, 0)
}

/** Showing it again clears the reports, so old ones cannot hide it twice. */
export async function decideCommunityContent(
  db: Database,
  actor: AuthUser,
  targetType: Target,
  id: string,
  status: "VISIBLE" | "HIDDEN",
) {
  assertAdmin(actor)
  const table = tables[targetType]
  await db.transaction(async (tx) => {
    const [changed] = await tx
      .update(table)
      .set({ status })
      .where(eq(table.id, id))
      .returning({ authorId: table.authorUserId })
    if (!changed) throw ApiError.notFound("লেখাটি খুঁজে পাওয়া যায়নি।")
    if (status === "HIDDEN" && changed.authorId !== actor.id)
      await notifyUsersOnce(tx, [changed.authorId], {
        title:
          targetType === "post"
            ? "নিয়মের সঙ্গে না মেলায় আপনার একটি পোস্ট সরানো হয়েছে।"
            : "নিয়মের সঙ্গে না মেলায় আপনার একটি কমেন্ট সরানো হয়েছে।",
        href: "/terms#community",
      })
    if (status === "VISIBLE")
      await tx
        .delete(communityReports)
        .where(
          and(
            eq(communityReports.targetType, targetType),
            eq(communityReports.targetId, id),
          ),
        )
    await tx.insert(auditEvents).values({
      actorUserId: actor.id,
      entityType: `community_${targetType}`,
      entityId: id,
      action: `COMMUNITY_${status}`,
    })
  })
}
