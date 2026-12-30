import type {
  CommunityPostInput,
  CommunityPostQuery,
  CommunityReportInput,
} from "@arogdisha/contracts"
import { and, eq, gte, inArray, or, sql, type SQL } from "drizzle-orm"

import type { Database } from "../../db"
import {
  communityPosts,
  communityReports,
  postComments,
  postHelpfulMarks,
} from "../../db/schema"
import { ApiError } from "../../utils/apiError"
import { getBangladeshDateString } from "../../utils/date"
import { buildPaginationMeta, getPaginationParams } from "../../utils/paginate"
import { alertMatchingDonors } from "../blood-donors/blood-donors.service"
import { findUpazilaId } from "../geography/geography.service"
import { notifyUsers } from "../notifications/notifications.service"
import {
  isOpenPost,
  selectComments,
  selectPosts,
} from "./community-posts.repository"
import { assertSafeText } from "./post-safety"

const POSTS_PER_DAY = 5
const REPORTS_TO_HOLD = 3

const postMissing = () => ApiError.notFound("পোস্টটি খুঁজে পাওয়া যায়নি।")

/** Everyone sees visible posts. The author also sees the one held back. */
function readableBy(viewerId: string | null): SQL {
  const visible = eq(communityPosts.status, "VISIBLE")
  return viewerId
    ? or(visible, eq(communityPosts.authorUserId, viewerId))!
    : visible
}

export async function listPosts(
  db: Database,
  viewerId: string | null,
  query: CommunityPostQuery,
) {
  const { page, limit, offset } = getPaginationParams(query)
  if (query.mine && !viewerId)
    throw ApiError.unauthorized("নিজের পোস্ট দেখতে লগইন করুন।")
  const where = and(
    // Own posts also show the ones that wait for a moderator.
    query.mine && viewerId
      ? eq(communityPosts.authorUserId, viewerId)
      : eq(communityPosts.status, "VISIBLE"),
    query.open ? isOpenPost : undefined,
    query.kind ? eq(communityPosts.kind, query.kind) : undefined,
    query.bloodGroup
      ? eq(communityPosts.bloodGroup, query.bloodGroup)
      : undefined,
  )
  const items = await selectPosts(db, viewerId, where, { limit, offset })
  const [count] = await db
    .select({ total: sql<number>`cast(count(*) as int)` })
    .from(communityPosts)
    .where(where)
  return { items, meta: buildPaginationMeta(count?.total ?? 0, page, limit) }
}

export async function getPost(
  db: Database,
  viewerId: string | null,
  id: string,
) {
  const [post] = await selectPosts(
    db,
    viewerId,
    and(eq(communityPosts.id, id), readableBy(viewerId)),
    { limit: 1, offset: 0 },
  )
  if (!post) throw postMissing()
  return post
}

export async function createPost(
  db: Database,
  userId: string,
  input: CommunityPostInput,
) {
  if (input.body) assertSafeText(input.body)
  if (input.kind === "BLOOD") {
    assertSafeText(input.blood.place)
    if (input.blood.neededOn < getBangladeshDateString())
      throw ApiError.badRequest("রক্ত লাগার তারিখ পার হয়ে গেছে।")
  }
  const upazilaId = input.upazilaSlug
    ? await findUpazilaId(db, input.upazilaSlug)
    : null

  const id = await db.transaction(async (tx) => {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtext(${`community-post:${userId}`}))`,
    )
    const [today] = await tx
      .select({ posts: sql<number>`cast(count(*) as int)` })
      .from(communityPosts)
      .where(
        and(
          eq(communityPosts.authorUserId, userId),
          gte(communityPosts.createdAt, sql`now() - interval '1 day'`),
        ),
      )
    if ((today?.posts ?? 0) >= POSTS_PER_DAY)
      throw ApiError.tooManyRequests("এক দিনে ৫টির বেশি পোস্ট করা যায় না।")
    const [post] = await tx
      .insert(communityPosts)
      .values({
        authorUserId: userId,
        kind: input.kind,
        body: input.body,
        upazilaId,
        ...(input.kind === "BLOOD"
          ? input.blood
          : { hideName: input.hideName }),
      })
      .returning({ id: communityPosts.id })
    if (!post) throw ApiError.internal()
    if (input.kind === "BLOOD")
      await alertMatchingDonors(tx, {
        authorId: userId,
        bloodGroup: input.blood.bloodGroup,
        place: input.blood.place,
        postId: post.id,
        upazilaId,
      })
    return post.id
  })
  return getPost(db, userId, id)
}

export async function resolvePost(db: Database, userId: string, id: string) {
  const changed = await db
    .update(communityPosts)
    .set({ resolvedAt: new Date() })
    .where(
      and(eq(communityPosts.id, id), eq(communityPosts.authorUserId, userId)),
    )
    .returning({ id: communityPosts.id })
  if (changed.length === 0) throw postMissing()
  return getPost(db, userId, id)
}

/** Reports about a deleted post or comment go with it. */
export async function removePost(db: Database, userId: string, id: string) {
  await db.transaction(async (tx) => {
    const comments = tx
      .select({ id: postComments.id })
      .from(postComments)
      .where(eq(postComments.postId, id))
    const [own] = await tx
      .select({ id: communityPosts.id })
      .from(communityPosts)
      .where(
        and(eq(communityPosts.id, id), eq(communityPosts.authorUserId, userId)),
      )
      .for("update")
    if (!own) throw postMissing()
    await tx
      .delete(communityReports)
      .where(
        or(
          and(
            eq(communityReports.targetType, "post"),
            eq(communityReports.targetId, id),
          ),
          and(
            eq(communityReports.targetType, "comment"),
            inArray(communityReports.targetId, comments),
          ),
        ),
      )
    await tx.delete(communityPosts).where(eq(communityPosts.id, id))
  })
}

export async function setHelpful(
  db: Database,
  userId: string,
  postId: string,
  helpful: boolean,
) {
  await getPost(db, userId, postId)
  if (helpful)
    await db
      .insert(postHelpfulMarks)
      .values({ postId, userId })
      .onConflictDoNothing()
  else
    await db
      .delete(postHelpfulMarks)
      .where(
        and(
          eq(postHelpfulMarks.postId, postId),
          eq(postHelpfulMarks.userId, userId),
        ),
      )
  return getPost(db, userId, postId)
}

export async function listComments(
  db: Database,
  viewerId: string | null,
  postId: string,
) {
  await getPost(db, viewerId, postId)
  return selectComments(db, viewerId, postId)
}

export async function addComment(
  db: Database,
  userId: string,
  postId: string,
  body: string,
) {
  assertSafeText(body)
  await db.transaction(async (tx) => {
    const [post] = await tx
      .select({ authorId: communityPosts.authorUserId })
      .from(communityPosts)
      .where(
        and(
          eq(communityPosts.id, postId),
          eq(communityPosts.status, "VISIBLE"),
        ),
      )
    if (!post) throw postMissing()
    await tx.insert(postComments).values({ postId, authorUserId: userId, body })
    if (post.authorId !== userId)
      await notifyUsers(tx, [post.authorId], {
        title: "আপনার পোস্টে নতুন কমেন্ট এসেছে।",
        href: `/community/${postId}`,
      })
  })
  return selectComments(db, userId, postId)
}

export async function removeComment(db: Database, userId: string, id: string) {
  await db.transaction(async (tx) => {
    const [removed] = await tx
      .delete(postComments)
      .where(
        and(eq(postComments.id, id), eq(postComments.authorUserId, userId)),
      )
      .returning({ id: postComments.id })
    if (!removed) throw ApiError.notFound("কমেন্টটি খুঁজে পাওয়া যায়নি।")
    await tx
      .delete(communityReports)
      .where(
        and(
          eq(communityReports.targetType, "comment"),
          eq(communityReports.targetId, id),
        ),
      )
  })
}

/** Three different people reporting hides it until a moderator decides. */
export async function reportContent(
  db: Database,
  userId: string,
  { targetType, targetId, reason }: CommunityReportInput,
) {
  const table = targetType === "post" ? communityPosts : postComments
  await db.transaction(async (tx) => {
    const [target] = await tx
      .select({ authorId: table.authorUserId, status: table.status })
      .from(table)
      .where(eq(table.id, targetId))
      .for("update")
    if (!target || target.status === "HIDDEN")
      throw ApiError.notFound("লেখাটি খুঁজে পাওয়া যায়নি।")
    if (target.authorId === userId)
      throw ApiError.badRequest("নিজের লেখার বিরুদ্ধে জানানো যায় না।")
    await tx
      .insert(communityReports)
      .values({ targetType, targetId, reason, reporterUserId: userId })
      .onConflictDoNothing()
    const [count] = await tx
      .select({ total: sql<number>`cast(count(*) as int)` })
      .from(communityReports)
      .where(
        and(
          eq(communityReports.targetType, targetType),
          eq(communityReports.targetId, targetId),
        ),
      )
    if ((count?.total ?? 0) >= REPORTS_TO_HOLD)
      await tx
        .update(table)
        .set({ status: "PENDING" })
        .where(eq(table.id, targetId))
  })
}
