import type {
  NotificationCount,
  NotificationItem,
  NotificationQuery,
} from "@arogdisha/contracts"
import { and, desc, eq, inArray, isNull } from "drizzle-orm"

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

/**
 * For news about one person's act: five comments in a row, or a like taken
 * back and given again, tell the reader once. An unread copy moves to the top.
 * With `ever`, a copy that was read counts too.
 */
export async function notifyUsersOnce(
  db: Pick<Database, "insert" | "delete" | "select">,
  userIds: readonly string[],
  message: { title: string; href: string },
  { ever = false } = {},
) {
  if (userIds.length === 0) return
  const same = and(
    inArray(notifications.userId, [...userIds]),
    eq(notifications.title, message.title),
    eq(notifications.href, message.href),
  )
  if (!ever) {
    await db
      .delete(notifications)
      .where(and(same, isNull(notifications.readAt)))
    return notifyUsers(db, userIds, message)
  }
  const told = await db
    .select({ userId: notifications.userId })
    .from(notifications)
    .where(same)
  const known = new Set(told.map(({ userId }) => userId))
  await notifyUsers(
    db,
    userIds.filter((userId) => !known.has(userId)),
    message,
  )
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
