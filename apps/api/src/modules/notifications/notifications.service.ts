import type {
  NotificationCount,
  NotificationItem,
  NotificationQuery,
} from "@arogdisha/contracts"
import { and, desc, eq, isNull } from "drizzle-orm"

import type { Database } from "../../db"
import { notifications } from "../../db/schema"
import { buildPaginationMeta, getPaginationParams } from "../../utils/paginate"

export async function notifyUsers(
  db: Pick<Database, "insert">,
  userIds: readonly string[],
  message: { title: string; href: string },
) {
  if (userIds.length === 0) return
  await db
    .insert(notifications)
    .values(userIds.map((userId) => ({ userId, ...message })))
}

/** One indexed count. Every open page asks for it again and again. */
export async function countUnreadNotifications(
  db: Database,
  userId: string,
): Promise<NotificationCount> {
  const unread = await db.$count(
    notifications,
    and(eq(notifications.userId, userId), isNull(notifications.readAt)),
  )
  return { unread }
}

export async function listMyNotifications(
  db: Database,
  userId: string,
  query: NotificationQuery,
) {
  const { page, limit, offset } = getPaginationParams(query)
  const mine = eq(notifications.userId, userId)
  const [rows, total] = await Promise.all([
    db
      .select()
      .from(notifications)
      .where(mine)
      .orderBy(desc(notifications.createdAt), desc(notifications.id))
      .limit(limit)
      .offset(offset),
    db.$count(notifications, mine),
  ])
  return {
    items: rows.map((row): NotificationItem => ({
      id: row.id,
      title: row.title,
      href: row.href,
      isRead: row.readAt !== null,
      createdAt: row.createdAt.toISOString(),
    })),
    meta: buildPaginationMeta(total, page, limit),
  }
}

export async function markMyNotificationsRead(db: Database, userId: string) {
  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)))
}
