import type {
  AccountStatus,
  AdminUserSummary,
  UserRole,
} from "@arogdisha/contracts"
import { and, desc, eq, ilike, or, sql, type SQL } from "drizzle-orm"

import type { Database } from "../../../db"
import { auditEvents, sessions, users } from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"
import { buildPaginationMeta, getPaginationParams } from "../../../utils/paginate"
import { normalizeSearchQuery } from "../../../utils/query"

function toAdminUserSummary(row: typeof users.$inferSelect): AdminUserSummary {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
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
  const search = normalizeSearchQuery(query.q)
  const conditions: SQL[] = []

  if (query.role) conditions.push(eq(users.role, query.role))
  if (query.status) conditions.push(eq(users.status, query.status))
  if (search) {
    const pattern = `%${search}%`
    conditions.push(or(ilike(users.name, pattern), ilike(users.email, pattern))!)
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined
  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(users)
    .where(whereClause)

  const rows = await db
    .select()
    .from(users)
    .where(whereClause)
    .orderBy(desc(users.createdAt))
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
  db: Database,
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

export async function updateAdminUserStatus(
  db: Database,
  options: {
    targetUserId: string
    actorUserId: string
    status: AccountStatus
    reason: string
  },
): Promise<AdminUserSummary> {
  if (options.targetUserId === options.actorUserId) {
    throw ApiError.forbidden("নিজের অ্যাকাউন্টের অবস্থা পরিবর্তন করা যাবে না।")
  }

  return db.transaction(async (tx) => {
    const [target] = await tx
      .select()
      .from(users)
      .where(eq(users.id, options.targetUserId))
      .limit(1)
    if (!target) throw ApiError.notFound("ব্যবহারকারী খুঁজে পাওয়া যায়নি।")

    if (options.status === "SUSPENDED") {
      await assertNotLastActiveAdmin(tx as unknown as Database, target)
      await tx.delete(sessions).where(eq(sessions.userId, target.id))
    }

    const [updated] = await tx
      .update(users)
      .set({ status: options.status, updatedAt: new Date() })
      .where(eq(users.id, target.id))
      .returning()

    await tx.insert(auditEvents).values({
      actorUserId: options.actorUserId,
      action: `USER_STATUS_${options.status}`,
      entityType: "user",
      entityId: target.id,
    })

    if (!updated) throw ApiError.internal("ব্যবহারকারীর অবস্থা হালনাগাদ করা যায়নি।")
    return toAdminUserSummary(updated)
  })
}

export async function updateAdminUserRole(
  db: Database,
  options: {
    targetUserId: string
    actorUserId: string
    role: UserRole
    reason: string
  },
): Promise<AdminUserSummary> {
  if (options.targetUserId === options.actorUserId) {
    throw ApiError.forbidden("নিজের রোল পরিবর্তন করা যাবে না।")
  }

  return db.transaction(async (tx) => {
    const [target] = await tx
      .select()
      .from(users)
      .where(eq(users.id, options.targetUserId))
      .limit(1)
    if (!target) throw ApiError.notFound("ব্যবহারকারী খুঁজে পাওয়া যায়নি।")

    if (options.role !== "ADMIN") {
      await assertNotLastActiveAdmin(tx as unknown as Database, target)
    }

    const [updated] = await tx
      .update(users)
      .set({ role: options.role, updatedAt: new Date() })
      .where(eq(users.id, target.id))
      .returning()

    await tx.insert(auditEvents).values({
      actorUserId: options.actorUserId,
      action: `USER_ROLE_${options.role}`,
      entityType: "user",
      entityId: target.id,
    })

    if (!updated) throw ApiError.internal("ব্যবহারকারীর রোল হালনাগাদ করা যায়নি।")
    return toAdminUserSummary(updated)
  })
}
