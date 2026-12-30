import type {
  NotificationCount,
  NotificationItem,
  NotificationQuery,
} from "@arogdisha/contracts"
import { and, desc, eq, inArray, isNull, ne } from "drizzle-orm"

import type { Database } from "../../db"
import { notifications, users } from "../../db/schema"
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

const STAFF_NEWS = {
  submissions: "নতুন তথ্য জমা পড়েছে। দেখে সিদ্ধান্ত দিন।",
  reviews: "নতুন রিভিউ অনুমোদনের অপেক্ষায় আছে।",
  "auto-submissions": "কিছু তথ্য ৩ দিন পর নিজে থেকে প্রকাশিত হয়েছে। দেখে নিন।",
  "auto-reviews": "কিছু রিভিউ ৩ দিন পর নিজে থেকে প্রকাশিত হয়েছে। দেখে নিন।",
  community: "কয়েকজনের অভিযোগে একটি লেখা আটকে আছে। দেখে সিদ্ধান্ত দিন।",
} as const

/**
 * Tells the admins that work waits in Admin. Unread news of one
 * kind stays a single line, however much comes in. `/staff/*` opens Admin.
 */
export async function notifyStaff(
  db: Pick<Database, "insert" | "delete" | "select">,
  queue: keyof typeof STAFF_NEWS,
  actorId?: string,
) {
  const staff = await db
    .select({ id: users.id })
    .from(users)
    .where(
      and(
        eq(users.role, "ADMIN"),
        eq(users.status, "ACTIVE"),
        actorId ? ne(users.id, actorId) : undefined,
      ),
    )
  await notifyUsersOnce(
    db,
    staff.map(({ id }) => id),
    { title: STAFF_NEWS[queue], href: `/staff/${queue}` },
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
