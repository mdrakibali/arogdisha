import type {
  AccountStatus,
  AdminUserSummary,
  UserRole,
} from "@arogdisha/contracts"
import {
  and,
  desc,
  eq,
  getTableColumns,
  getTableName,
  ilike,
  or,
  sql,
  type SQL,
} from "drizzle-orm"

import type { Database } from "../../../db"
import { auditEvents, contributions, sessions, users } from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"
import {
  buildPaginationMeta,
  getPaginationParams,
} from "../../../utils/paginate"
import { containsPattern } from "../../../utils/like"
import { lockAdminGovernance } from "../admin-governance"

function toAdminUserSummary(
  row: typeof users.$inferSelect & { contributionsCount?: number },
): AdminUserSummary {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    image: row.image ?? null,
    contributionsCount: row.contributionsCount,
    role: row.role,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  }
}

export async function listAdminUsers(
  db: Database,
  query: {
    q?: string
    role?: UserRole
    status?: AccountStatus
    page?: number
    limit?: number
  },
) {
  const { page, limit, offset } = getPaginationParams(query)
  const pattern = containsPattern(query.q)
  const conditions: SQL[] = []

  if (query.role) conditions.push(eq(users.role, query.role))
  if (query.status) conditions.push(eq(users.status, query.status))
  if (pattern) {
    conditions.push(
      or(ilike(users.name, pattern), ilike(users.email, pattern))!,
    )
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined
  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(users)
    .where(whereClause)

  const rows = await db
    .select({
      ...getTableColumns(users),
      contributionsCount: sql<number>`(
      select count(*)::int from ${contributions}
      where ${sql.identifier(getTableName(contributions))}.${sql.identifier(contributions.submittedByUserId.name)}
        = ${sql.identifier(getTableName(users))}.${sql.identifier(users.id.name)}
    )`,
    })
    .from(users)
    .where(whereClause)
    .orderBy(desc(users.createdAt), desc(users.id))
    .limit(limit)
    .offset(offset)

  return {
    items: rows.map(toAdminUserSummary),
    meta: buildPaginationMeta(countRow?.count ?? 0, page, limit),
  }
}

export async function getAdminUserById(
  db: Database,
  userId: string,
): Promise<AdminUserSummary> {
  const [row] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1)
  if (!row) throw ApiError.notFound("ব্যবহারকারী খুঁজে পাওয়া যায়নি।")
  return toAdminUserSummary(row)
}

async function assertNotLastActiveAdmin(
  db: Pick<Database, "select">,
  targetUser: typeof users.$inferSelect,
): Promise<void> {
  if (targetUser.role !== "ADMIN" || targetUser.status !== "ACTIVE") return
  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(users)
    .where(and(eq(users.role, "ADMIN"), eq(users.status, "ACTIVE")))
  if ((countRow?.count ?? 0) <= 1) {
    throw ApiError.conflict(
      "সিস্টেমের সর্বশেষ সক্রিয় অ্যাডমিন অ্যাকাউন্ট পরিবর্তন করা যাবে না।",
    )
  }
}

type UserUpdate = {
  targetUserId: string
  actorUserId: string
  reason: string
}

type GovernanceChange =
  { field: "status"; value: AccountStatus } | { field: "role"; value: UserRole }

async function updateGovernedUser(
  db: Database,
  options: UserUpdate,
  change: GovernanceChange,
): Promise<AdminUserSummary> {
  if (options.targetUserId === options.actorUserId) {
    throw ApiError.forbidden(
      "নিজের অ্যাকাউন্টের অবস্থা বা রোল পরিবর্তন করা যাবে না।",
    )
  }

  return db.transaction(async (tx) => {
    await lockAdminGovernance(tx, options.actorUserId)
    const [target] = await tx
      .select()
      .from(users)
      .where(eq(users.id, options.targetUserId))
      .limit(1)
    if (!target) throw ApiError.notFound("ব্যবহারকারী খুঁজে পাওয়া যায়নি।")

    const previous = target[change.field]
    if (previous === change.value) return toAdminUserSummary(target)
    if (
      (change.field === "role" && change.value !== "ADMIN") ||
      (change.field === "status" && change.value !== "ACTIVE")
    ) {
      await assertNotLastActiveAdmin(tx, target)
    }
    const [updated] = await tx
      .update(users)
      .set({ [change.field]: change.value, updatedAt: new Date() })
      .where(eq(users.id, target.id))
      .returning()

    if (!updated) throw ApiError.internal("ব্যবহারকারীর তথ্য হালনাগাদ করা যায়নি।")
    if (change.field === "status") {
      await tx.delete(sessions).where(eq(sessions.userId, target.id))
    }

    await tx.insert(auditEvents).values({
      actorUserId: options.actorUserId,
      action: `USER_${change.field.toUpperCase()}_${change.value}`,
      entityType: "user",
      entityId: target.id,
      metadata: { previous, current: change.value, reason: options.reason },
    })

    return toAdminUserSummary(updated)
  })
}

export async function updateAdminUserStatus(
  db: Database,
  options: UserUpdate & { status: AccountStatus },
): Promise<AdminUserSummary> {
  return updateGovernedUser(db, options, {
    field: "status",
    value: options.status,
  })
}

export async function updateAdminUserRole(
  db: Database,
  options: UserUpdate & { role: UserRole },
): Promise<AdminUserSummary> {
  return updateGovernedUser(db, options, { field: "role", value: options.role })
}
