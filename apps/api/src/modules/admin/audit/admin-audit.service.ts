import type { AdminAuditEventItem } from "@arogdisha/contracts"
import { and, desc, eq, sql, type SQL } from "drizzle-orm"

import type { Database } from "../../../db"
import { auditEvents } from "../../../db/schema"
import {
  buildPaginationMeta,
  getPaginationParams,
} from "../../../utils/paginate"

export async function listAdminAuditEvents(
  db: Database,
  query: {
    actorUserId?: string
    action?: string
    entityType?: string
    entityId?: string
    page?: number
    limit?: number
  },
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

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined

  const [countRow] = await db
    .select({ count: sql<number>`cast(count(*) as int)` })
    .from(auditEvents)
    .where(whereClause)

  const rows = await db
    .select()
    .from(auditEvents)
    .where(whereClause)
    .orderBy(desc(auditEvents.createdAt), desc(auditEvents.id))
    .limit(limit)
    .offset(offset)

  const items: AdminAuditEventItem[] = rows.map((row) => ({
    id: row.id,
    actorUserId: row.actorUserId ?? null,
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
