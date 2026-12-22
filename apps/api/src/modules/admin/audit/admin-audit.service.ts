import type {
  AdminAuditEventItem,
  AdminAuditEventsQuerySchema,
} from "@arogdisha/contracts"
import { and, desc, eq, gte, ilike, lt, or, sql, type SQL } from "drizzle-orm"

import type { z } from "zod"

import type { Database } from "../../../db"
import { auditEvents, users } from "../../../db/schema"
import { containsPattern } from "../../../utils/like"
import {
  buildPaginationMeta,
  getPaginationParams,
} from "../../../utils/paginate"

export async function listAdminAuditEvents(
  db: Database,
  query: Partial<z.output<typeof AdminAuditEventsQuerySchema>>,
) {
  const { page, limit, offset } = getPaginationParams(query)
  const conditions: SQL[] = []

  if (query.actorUserId) {
    conditions.push(eq(auditEvents.actorUserId, query.actorUserId))
  }
  if (query.action) {
    conditions.push(eq(auditEvents.action, query.action))
  }
  if (query.entityType) {
    conditions.push(eq(auditEvents.entityType, query.entityType))
  }
  if (query.entityId) {
    conditions.push(eq(auditEvents.entityId, query.entityId))
  }

  if (query.from)
    conditions.push(gte(auditEvents.createdAt, new Date(query.from)))
  if (query.to) conditions.push(lt(auditEvents.createdAt, new Date(query.to)))
  const pattern = containsPattern(query.q)
  const search =
    pattern &&
    or(
      ilike(auditEvents.action, pattern),
      ilike(auditEvents.entityType, pattern),
      ilike(auditEvents.entityId, pattern),
      ilike(sql`${users.role}::text`, pattern),
      ilike(users.name, pattern),
    )
  if (search) conditions.push(search)

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined

  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(auditEvents)
    .leftJoin(users, eq(users.id, auditEvents.actorUserId))
    .where(whereClause)

  const rows = await db
    .select({
      id: auditEvents.id,
      actorUserId: auditEvents.actorUserId,
      actorName: users.name,
      actorRole: users.role,
      action: auditEvents.action,
      entityType: auditEvents.entityType,
      entityId: auditEvents.entityId,
      createdAt: auditEvents.createdAt,
    })
    .from(auditEvents)
    .leftJoin(users, eq(users.id, auditEvents.actorUserId))
    .where(whereClause)
    .orderBy(desc(auditEvents.createdAt), desc(auditEvents.id))
    .limit(limit)
    .offset(offset)

  const items: AdminAuditEventItem[] = rows.map((row) => ({
    id: row.id,
    actorUserId: row.actorUserId ?? null,
    actorName: row.actorName ?? null,
    actorRole: row.actorRole ?? null,
    action: row.action,
    entityType: row.entityType,
    entityId: row.entityId ?? null,
    createdAt: row.createdAt.toISOString(),
  }))

  return {
    items,
    meta: buildPaginationMeta(countRow?.count ?? 0, page, limit),
  }
}
