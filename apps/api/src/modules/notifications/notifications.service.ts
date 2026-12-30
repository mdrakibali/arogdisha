import type { NotificationList } from "@arogdisha/contracts"
import { and, desc, eq, isNull, sql } from "drizzle-orm"

import type { Database } from "../../db"
import { notifications } from "../../db/schema"

const RECENT = 30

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

export async function listMyNotifications(
  db: Database,
  userId: string,
): Promise<NotificationList> {
  const [rows, [count]] = await Promise.all([
    db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(RECENT),
    db
      .select({ unread: sql<number>`cast(count(*) as int)` })
      .from(notifications)
      .where(
        and(eq(notifications.userId, userId), isNull(notifications.readAt)),
      ),
  ])
  return {
    unread: count?.unread ?? 0,
    items: rows.map((row) => ({
      id: row.id,
      title: row.title,
      href: row.href,
      isRead: row.readAt !== null,
      createdAt: row.createdAt.toISOString(),
    })),
  }
}

export async function markMyNotificationsRead(db: Database, userId: string) {
  await db
    .update(notifications)
    .set({ readAt: new Date() })
    .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)))
}
