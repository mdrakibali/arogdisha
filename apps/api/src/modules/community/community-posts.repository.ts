import type { CommunityPost, PostComment } from "@arogdisha/contracts"
import { and, desc, eq, sql, type SQL } from "drizzle-orm"

import type { Database } from "../../db"
import {
  communityPosts,
  contributions,
  postComments,
  postHelpfulMarks,
  upazilas,
  users,
} from "../../db/schema"
import { todayDhaka } from "../../utils/today-dhaka"

const HIDDEN_NAME = "নাম প্রকাশে অনিচ্ছুক"
/** The asker of a post without a name, inside its own talk. */
export const HIDDEN_ASKER = "প্রশ্নকারী"

/** Not settled by its author, and the day blood is needed has not passed. */
export const isOpenPost = sql<boolean>`${communityPosts.resolvedAt} is null and coalesce(${communityPosts.neededOn} >= ${todayDhaka}, true)`
const approvedContributions = sql<number>`(
  select cast(count(*) as int) from ${contributions}
  where ${contributions.submittedByUserId} = ${users.id}
    and ${contributions.status} = 'APPROVED'
)`

export async function selectPosts(
  db: Pick<Database, "select">,
  viewerId: string | null,
  where: SQL | undefined,
  page: { limit: number; offset: number },
): Promise<CommunityPost[]> {
  const rows = await db
    .select({
      post: communityPosts,
      authorName: users.name,
      authorImage: users.image,
      approvedContributions,
      upazilaName: upazilas.name,
      isOpen: isOpenPost,
      commentCount: sql<number>`(
        select cast(count(*) as int) from ${postComments}
        where ${postComments.postId} = ${communityPosts.id}
          and ${postComments.status} = 'VISIBLE'
      )`,
      helpfulCount: sql<number>`(
        select cast(count(*) as int) from ${postHelpfulMarks}
        where ${postHelpfulMarks.postId} = ${communityPosts.id}
      )`,
      markedHelpful: sql<boolean>`exists(
        select 1 from ${postHelpfulMarks}
        where ${postHelpfulMarks.postId} = ${communityPosts.id}
          and ${postHelpfulMarks.userId} = ${viewerId}
      )`,
    })
    .from(communityPosts)
    .innerJoin(users, eq(users.id, communityPosts.authorUserId))
    .leftJoin(upazilas, eq(upazilas.id, communityPosts.upazilaId))
    .where(where)
    .orderBy(sql`${communityPosts.createdAt} desc`, communityPosts.id)
    .limit(page.limit)
    .offset(page.offset)

  return rows.map(({ post, isOpen, ...row }) => ({
    id: post.id,
    kind: post.kind,
    body: post.body,
    upazilaName: row.upazilaName,
    blood:
      post.bloodGroup && post.bags && post.neededOn && post.place
        ? {
            bloodGroup: post.bloodGroup,
            bags: post.bags,
            neededOn: post.neededOn,
            place: post.place,
            contactPhone: isOpen ? post.contactPhone : null,
          }
        : null,
    author: post.hideName
      ? { name: HIDDEN_NAME, imageUrl: null, approvedContributions: 0 }
      : {
          name: row.authorName,
          imageUrl: row.authorImage ?? null,
          approvedContributions: row.approvedContributions,
        },
    status: post.status,
    isMine: post.authorUserId === viewerId,
    isResolved: post.resolvedAt !== null,
    commentCount: row.commentCount,
    helpfulCount: row.helpfulCount,
    markedHelpful: row.markedHelpful,
    createdAt: post.createdAt.toISOString(),
  }))
}

export async function selectComments(
  db: Pick<Database, "select">,
  viewerId: string | null,
  postId: string,
): Promise<PostComment[]> {
  const rows = await db
    .select({
      comment: postComments,
      authorName: users.name,
      authorImage: users.image,
      approvedContributions,
      isHiddenAsker: sql<boolean>`${communityPosts.hideName} and ${communityPosts.authorUserId} = ${postComments.authorUserId}`,
    })
    .from(postComments)
    .innerJoin(users, eq(users.id, postComments.authorUserId))
    .innerJoin(communityPosts, eq(communityPosts.id, postComments.postId))
    .where(
      and(eq(postComments.postId, postId), eq(postComments.status, "VISIBLE")),
    )
    // A very long talk keeps its latest part, shown oldest first.
    .orderBy(desc(postComments.createdAt))
    .limit(200)
  return rows.reverse().map(({ comment, isHiddenAsker, ...row }) => ({
    id: comment.id,
    body: comment.body,
    author: isHiddenAsker
      ? { name: HIDDEN_ASKER, imageUrl: null, approvedContributions: 0 }
      : {
          name: row.authorName,
          imageUrl: row.authorImage ?? null,
          approvedContributions: row.approvedContributions,
        },
    status: comment.status,
    isMine: comment.authorUserId === viewerId,
    createdAt: comment.createdAt.toISOString(),
  }))
}
