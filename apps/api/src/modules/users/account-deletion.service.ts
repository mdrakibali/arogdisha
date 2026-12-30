import { and, eq, inArray, or, sql } from "drizzle-orm"

import type { Database } from "../../db"
import {
  accounts,
  auditEvents,
  bloodDonors,
  communityPosts,
  communityReports,
  communityWriteLimits,
  contributions,
  donorContactViews,
  notifications,
  postComments,
  postHelpfulMarks,
  reviews,
  roleDelegations,
  savedItems,
  sessions,
  users,
} from "../../db/schema"
import { ApiError } from "../../utils/apiError"

const NAME_OF_NOBODY = "মুছে ফেলা অ্যাকাউন্ট"

/**
 * Removes the person and what they wrote. The row itself stays without a name
 * or an email, because published records and past decisions point to it. A
 * later login with the same Google account starts a new account.
 */
export async function deleteMyAccount(db: Database, userId: string) {
  await db.transaction(async (tx) => {
    const [person] = await tx
      .select({ role: users.role })
      .from(users)
      .where(and(eq(users.id, userId), eq(users.status, "ACTIVE")))
      .for("update")
    if (!person) throw ApiError.forbidden()
    if (person.role === "ADMIN")
      throw ApiError.forbidden(
        "অ্যাডমিন অ্যাকাউন্ট মোছা যায় না। আগে অন্য অ্যাডমিন আপনার ভূমিকা বদলে দিন।",
      )

    const ownPosts = tx
      .select({ id: communityPosts.id })
      .from(communityPosts)
      .where(eq(communityPosts.authorUserId, userId))
    const goingComments = tx
      .select({ id: postComments.id })
      .from(postComments)
      .where(
        or(
          eq(postComments.authorUserId, userId),
          inArray(postComments.postId, ownPosts),
        ),
      )
    await tx
      .delete(communityReports)
      .where(
        or(
          eq(communityReports.reporterUserId, userId),
          and(
            eq(communityReports.targetType, "post"),
            inArray(communityReports.targetId, ownPosts),
          ),
          and(
            eq(communityReports.targetType, "comment"),
            inArray(communityReports.targetId, goingComments),
          ),
        ),
      )
    // Comments and likes on a post go with it.
    await tx
      .delete(communityPosts)
      .where(eq(communityPosts.authorUserId, userId))
    await tx.delete(postComments).where(eq(postComments.authorUserId, userId))
    await tx.delete(reviews).where(eq(reviews.authorUserId, userId))
    await tx
      .update(contributions)
      .set({
        status: "WITHDRAWN",
        version: sql`${contributions.version} + 1`,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(contributions.submittedByUserId, userId),
          inArray(contributions.status, ["DRAFT", "PENDING", "NEEDS_REVISION"]),
        ),
      )
    await tx
      .delete(donorContactViews)
      .where(eq(donorContactViews.viewerUserId, userId))
    for (const table of [
      postHelpfulMarks,
      bloodDonors,
      savedItems,
      notifications,
      communityWriteLimits,
      roleDelegations,
      accounts,
      sessions,
    ])
      await tx.delete(table).where(eq(table.userId, userId))

    await tx
      .update(users)
      .set({
        name: NAME_OF_NOBODY,
        email: `deleted-${userId}@deleted.invalid`,
        emailVerified: false,
        image: null,
        role: "USER",
        status: "SUSPENDED",
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
    await tx.insert(auditEvents).values({
      actorUserId: userId,
      entityType: "user",
      entityId: userId,
      action: "ACCOUNT_DELETED",
    })
  })
}
