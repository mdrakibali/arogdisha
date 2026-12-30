import { and, desc, eq, notInArray, sql } from "drizzle-orm"

import type { Database } from "../../db"
import { communityPosts, postComments, users } from "../../db/schema"
import { notifyUsersOnce } from "../notifications/notifications.service"
import { HIDDEN_ASKER } from "./community-posts.repository"

type Db = Pick<Database, "select" | "insert" | "delete">

/** A long talk tells the people who wrote last, not everyone who ever did. */
const MOST_TALKERS = 50

async function nameOf(db: Db, userId: string) {
  const [person] = await db
    .select({ name: users.name })
    .from(users)
    .where(eq(users.id, userId))
  return person?.name ?? "একজন"
}

/** The author hears about each comment, and so do others in the same talk. */
export async function tellAboutComment(
  db: Db,
  post: { id: string; authorId: string; hideName: boolean },
  actorId: string,
) {
  const href = `/community/${post.id}`
  const isAuthor = post.authorId === actorId
  // The talk shows a hidden asker without a name, so the notice does too.
  const name =
    isAuthor && post.hideName ? HIDDEN_ASKER : await nameOf(db, actorId)
  if (!isAuthor)
    await notifyUsersOnce(db, [post.authorId], {
      title: `${name} আপনার পোস্টে কমেন্ট করেছেন।`,
      href,
    })
  const talkers = await db
    .select({ userId: postComments.authorUserId })
    .from(postComments)
    .where(
      and(
        eq(postComments.postId, post.id),
        eq(postComments.status, "VISIBLE"),
        notInArray(postComments.authorUserId, [actorId, post.authorId]),
      ),
    )
    .groupBy(postComments.authorUserId)
    .orderBy(desc(sql`max(${postComments.createdAt})`))
    .limit(MOST_TALKERS)
  await notifyUsersOnce(
    db,
    talkers.map(({ userId }) => userId),
    {
      title: isAuthor
        ? `${name} নিজের পোস্টে উত্তর দিয়েছেন। আপনিও সেখানে কমেন্ট করেছিলেন।`
        : `আপনি যে পোস্টে কমেন্ট করেছেন, সেখানে ${name} কমেন্ট করেছেন।`,
      href,
    },
  )
}

export async function tellAboutLike(db: Db, postId: string, actorId: string) {
  const [post] = await db
    .select({ authorId: communityPosts.authorUserId })
    .from(communityPosts)
    .where(eq(communityPosts.id, postId))
  if (!post || post.authorId === actorId) return
  await notifyUsersOnce(
    db,
    [post.authorId],
    {
      title: `${await nameOf(db, actorId)} আপনার পোস্টে লাইক দিয়েছেন।`,
      href: `/community/${postId}`,
    },
    { ever: true },
  )
}
