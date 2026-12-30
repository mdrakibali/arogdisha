import { eq } from "drizzle-orm"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import * as schema from "../src/db/schema"
import {
  countHeldCommunity,
  decideCommunityContent,
} from "../src/modules/admin/community/admin-community.service"
import {
  addComment,
  createPost,
  reportContent,
  setHelpful,
} from "../src/modules/community/community.service"
import {
  listMyNotifications,
  markMyNotificationsRead,
  notifyStaff,
} from "../src/modules/notifications/notifications.service"
import { deleteMyAccount } from "../src/modules/users/account-deletion.service"
import type { AuthUser } from "../src/types/env"
import { pgBin, startMigratedPostgres } from "./helpers/postgres"

type TestDatabase = Awaited<ReturnType<typeof startMigratedPostgres>>

const question = {
  kind: "QUESTION" as const,
  body: "কোন ডাক্তার দেখালে ভালো হবে?",
  upazilaSlug: null,
  hideName: false,
}

describe.skipIf(!pgBin)("leaving, and news for staff", () => {
  let server: TestDatabase
  let db: TestDatabase["db"]

  beforeAll(async () => {
    server = await startMigratedPostgres()
    db = server.db
    await db.insert(schema.users).values(
      [
        ["leaver", "USER"],
        ["other", "USER"],
        ["r2", "USER"],
        ["r3", "USER"],
        ["mod", "MODERATOR"],
        ["boss", "ADMIN"],
      ].map(([id, role]) => ({
        id: id!,
        name: `Name ${id}`,
        email: `${id}@example.test`,
        role: role as "USER",
      })),
    )
    await db.insert(schema.upazilas).values({ slug: "sadar", name: "Sadar" })
  }, 30_000)

  afterAll(async () => {
    await server?.stop()
  }, 15_000)

  const titles = async (userId: string) =>
    (await listMyNotifications(db, userId, { page: 1, limit: 20 })).items.map(
      (item) => item.title,
    )

  it("tells staff once per queue, and never the person who acted", async () => {
    await notifyStaff(db, "submissions", "other")
    await notifyStaff(db, "submissions", "other")
    await notifyStaff(db, "reviews", "mod")
    expect(await titles("mod")).toEqual([
      "নতুন তথ্য জমা পড়েছে। দেখে সিদ্ধান্ত দিন।",
    ])
    expect(await titles("boss")).toHaveLength(2)
    expect(await titles("other")).toEqual([])
  })

  it("counts a held post for staff and tells its author when it goes", async () => {
    await markMyNotificationsRead(db, "mod")
    const post = await createPost(db, "other", question)
    for (const reporter of ["leaver", "r2", "r3"])
      await reportContent(db, reporter, {
        targetType: "post",
        targetId: post.id,
        reason: "WRONG",
      })
    expect(await countHeldCommunity(db)).toBe(1)
    expect((await titles("mod"))[0]).toContain("আটকে আছে")
    const actor = { id: "mod", role: "MODERATOR" } as AuthUser
    await decideCommunityContent(db, actor, "post", post.id, "HIDDEN")
    expect(await countHeldCommunity(db)).toBe(0)
    expect((await titles("other"))[0]).toContain("একটি পোস্ট সরানো হয়েছে")
  })

  it("removes the person but keeps published records", async () => {
    const own = await createPost(db, "leaver", question)
    const others = await createPost(db, "r2", question)
    await addComment(db, "r2", own.id, "সদর হাসপাতালে যান।")
    await addComment(db, "leaver", others.id, "আমিও জানতে চাই।")
    await setHelpful(db, "leaver", others.id, true)
    const [upazila] = await db.select().from(schema.upazilas)
    await db.insert(schema.bloodDonors).values({
      userId: "leaver",
      displayName: "Name leaver",
      bloodGroup: "O+",
      upazilaId: upazila!.id,
      phone: "01712345678",
    })
    await db.insert(schema.accounts).values({
      id: "a1",
      userId: "leaver",
      accountId: "google-1",
      providerId: "google",
    })
    await db.insert(schema.sessions).values({
      id: "s1",
      userId: "leaver",
      token: "t1",
      expiresAt: new Date(Date.now() + 60_000),
    })
    await db.insert(schema.reviews).values({
      authorUserId: "leaver",
      targetType: "doctor",
      targetId: crypto.randomUUID(),
      rating: 4,
      comment: "ভালো ব্যবহার করেছেন।",
    })
    await db.insert(schema.contributions).values(
      (["PENDING", "APPROVED"] as const).map((status) => ({
        submittedByUserId: "leaver",
        category: "doctor" as const,
        status,
      })),
    )

    await deleteMyAccount(db, "leaver")

    const byUser = [
      schema.bloodDonors,
      schema.accounts,
      schema.sessions,
      schema.notifications,
      schema.postHelpfulMarks,
      schema.communityWriteLimits,
    ]
    for (const table of byUser)
      expect(await db.$count(table, eq(table.userId, "leaver"))).toBe(0)
    const written = [schema.communityPosts, schema.postComments, schema.reviews]
    for (const table of written)
      expect(await db.$count(table, eq(table.authorUserId, "leaver"))).toBe(0)
    expect(
      await db.$count(
        schema.communityReports,
        eq(schema.communityReports.reporterUserId, "leaver"),
      ),
    ).toBe(0)

    const [person] = await db
      .select()
      .from(schema.users)
      .where(eq(schema.users.id, "leaver"))
    expect(person).toMatchObject({
      name: "মুছে ফেলা অ্যাকাউন্ট",
      image: null,
      status: "SUSPENDED",
    })
    expect(person!.email).not.toContain("example.test")
    const kept = await db
      .select({ status: schema.contributions.status })
      .from(schema.contributions)
      .where(eq(schema.contributions.submittedByUserId, "leaver"))
    expect(kept.map(({ status }) => status).sort()).toEqual([
      "APPROVED",
      "WITHDRAWN",
    ])
    // What others wrote elsewhere is untouched.
    expect(await db.$count(schema.communityPosts)).toBe(2)
    await expect(deleteMyAccount(db, "leaver")).rejects.toMatchObject({
      statusCode: 403,
    })
  })

  it("does not let an admin leave the site without one", async () => {
    await expect(deleteMyAccount(db, "boss")).rejects.toMatchObject({
      statusCode: 403,
    })
    expect(await db.$count(schema.users, eq(schema.users.role, "ADMIN"))).toBe(
      1,
    )
  })
})
