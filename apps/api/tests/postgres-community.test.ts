import { and, eq } from "drizzle-orm"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import * as schema from "../src/db/schema"
import {
  decideCommunityContent,
  listCommunityForReview,
} from "../src/modules/admin/community/admin-community.service"
import {
  listBloodDonors,
  openDonorContact,
  saveMyDonorProfile,
} from "../src/modules/blood-donors/blood-donors.service"
import {
  addComment,
  createPost,
  getPost,
  listComments,
  listPosts,
  removePost,
  reportContent,
  resolvePost,
  setHelpful,
} from "../src/modules/community/community.service"
import { listMyNotifications } from "../src/modules/notifications/notifications.service"
import {
  listMySavedItems,
  removeSavedItem,
  saveItem,
} from "../src/modules/saved-items/saved-items.service"
import type { AuthUser } from "../src/types/env"
import { getBangladeshDateString } from "../src/utils/date"
import { pgBin, startMigratedPostgres } from "./helpers/postgres"

type TestDatabase = Awaited<ReturnType<typeof startMigratedPostgres>>

const page = { page: 1, limit: 20 }
const inDays = (days: number) =>
  getBangladeshDateString(new Date(Date.now() + days * 86_400_000))
const donor = {
  displayName: "Donor",
  upazilaSlug: "sadar",
  phone: "01712345678",
  lastDonatedOn: null,
  isAvailable: true,
}
const question = (body = "কোন ডাক্তার দেখালে ভালো হবে?") => ({
  kind: "QUESTION" as const,
  body,
  upazilaSlug: null,
  hideName: true,
})
const bloodRequest = {
  kind: "BLOOD" as const,
  body: "",
  upazilaSlug: "sadar",
  blood: {
    bloodGroup: "A+" as const,
    bags: 2,
    neededOn: inDays(1),
    place: "সদর হাসপাতাল",
    contactPhone: "01812345678",
  },
}

describe.skipIf(!pgBin)("donors, posts, saved items and notices", () => {
  let server: TestDatabase
  let db: TestDatabase["db"]
  let areaId: string

  beforeAll(async () => {
    server = await startMigratedPostgres()
    db = server.db
    await db
      .insert(schema.users)
      .values(
        ["asker", "ready", "resting", "wrong", "r1", "r2", "r3", "mod"].map(
          (id) => ({ id, name: `Name ${id}`, email: `${id}@example.test` }),
        ),
      )
    const [area] = await db
      .insert(schema.upazilas)
      .values({ slug: "sadar", name: "Sadar" })
      .returning()
    areaId = area!.id
  }, 30_000)

  afterAll(async () => {
    await server?.stop()
  }, 15_000)

  const unread = async (userId: string) =>
    (await listMyNotifications(db, userId)).unread

  it("tells only donors who can give to the patient now", async () => {
    await saveMyDonorProfile(db, "ready", { ...donor, bloodGroup: "O-" })
    await saveMyDonorProfile(db, "resting", {
      ...donor,
      bloodGroup: "A+",
      lastDonatedOn: inDays(-30),
    })
    await saveMyDonorProfile(db, "wrong", { ...donor, bloodGroup: "B+" })
    const post = await createPost(db, "asker", bloodRequest)
    expect(await unread("ready")).toBe(1)
    expect(await unread("resting")).toBe(0)
    expect(await unread("wrong")).toBe(0)
    expect(post.blood?.contactPhone).toBe("01812345678")

    const settled = await resolvePost(db, "asker", post.id)
    expect(settled.blood?.contactPhone).toBeNull()
    await expect(resolvePost(db, "ready", post.id)).rejects.toMatchObject({
      statusCode: 404,
    })
  })

  it("lists donors without numbers and limits who opens them", async () => {
    const { items, meta } = await listBloodDonors(db, page)
    expect(meta.total).toBe(3)
    expect(JSON.stringify(items)).not.toContain("01712345678")
    expect(items.at(-1)?.readyOn).toBe(inDays(90))

    const target = items.find((item) => item.bloodGroup === "B+")!
    await expect(openDonorContact(db, "asker", target.id)).resolves.toEqual({
      phone: "01712345678",
    })
    await openDonorContact(db, "asker", target.id)
    expect(await unread("wrong")).toBe(1)

    const others = Array.from({ length: 10 }, (_, index) => `many-${index}`)
    await db
      .insert(schema.users)
      .values(
        others.map((id) => ({ id, name: id, email: `${id}@example.test` })),
      )
    const extra = await db
      .insert(schema.bloodDonors)
      .values(
        others.map((userId) => ({
          userId,
          displayName: userId,
          bloodGroup: "AB+" as const,
          upazilaId: areaId,
          phone: "01912345678",
        })),
      )
      .returning({ id: schema.bloodDonors.id })
    for (const item of extra.slice(0, 9))
      await openDonorContact(db, "asker", item.id)
    await expect(
      openDonorContact(db, "asker", extra[9]!.id),
    ).rejects.toMatchObject({ statusCode: 429 })
  })

  it("hides the asker's name everywhere outside moderation", async () => {
    const post = await createPost(db, "asker", question())
    await addComment(db, "r1", post.id, "সদর হাসপাতালে যান।")
    await addComment(db, "asker", post.id, "ধন্যবাদ।")
    const comments = await listComments(db, null, post.id)
    expect(comments.map((item) => item.author.name)).toEqual([
      "Name r1",
      "প্রশ্নকারী",
    ])
    const publicView = [await getPost(db, null, post.id), comments]
    expect(JSON.stringify(publicView)).not.toContain("Name asker")
    expect(await unread("asker")).toBe(1)

    await setHelpful(db, "r1", post.id, true)
    const marked = await setHelpful(db, "r1", post.id, true)
    expect(marked).toMatchObject({ helpfulCount: 1, markedHelpful: true })
  })

  it.each([
    "এক ব্যাগ রক্ত বিক্রি করব",
    "সিরিয়াল পেতে ০১৭১২-৩৪৫৬৭৮ নম্বরে ফোন দিন",
    "বিস্তারিত দেখুন www.example.com",
  ])("refuses %s", async (body) => {
    await expect(createPost(db, "r3", question(body))).rejects.toMatchObject({
      statusCode: 400,
    })
  })

  it("holds a post after three people report it", async () => {
    const post = await createPost(db, "r3", question("ভুল কথা লেখা একটি পোস্ট"))
    const report = (userId: string) =>
      reportContent(db, userId, {
        targetType: "post",
        targetId: post.id,
        reason: "WRONG",
      })
    await expect(report("r3")).rejects.toMatchObject({ statusCode: 400 })
    await report("r1")
    await report("r1")
    await report("r2")
    expect((await getPost(db, null, post.id)).status).toBe("VISIBLE")
    await report("asker")
    await expect(getPost(db, null, post.id)).rejects.toMatchObject({
      statusCode: 404,
    })
    expect((await getPost(db, "r3", post.id)).status).toBe("PENDING")

    const moderator = { id: "mod", role: "MODERATOR" } as AuthUser
    await expect(
      listCommunityForReview(db, { id: "r1", role: "USER" } as AuthUser, page),
    ).rejects.toMatchObject({ statusCode: 403 })
    const queue = await listCommunityForReview(db, moderator, {
      ...page,
      status: "PENDING",
    })
    expect(queue.items).toMatchObject([
      { id: post.id, reports: 3, authorName: "Name r3" },
    ])
    await decideCommunityContent(db, moderator, "post", post.id, "VISIBLE")
    expect((await getPost(db, null, post.id)).status).toBe("VISIBLE")
    await decideCommunityContent(db, moderator, "post", post.id, "HIDDEN")
    const feed = await listPosts(db, "r3", page)
    expect(feed.items.some((item) => item.id === post.id)).toBe(false)
  })

  it("limits posts per day and deletes an own post", async () => {
    const first = await createPost(db, "r2", question())
    for (let index = 0; index < 4; index += 1)
      await createPost(db, "r2", question())
    await expect(createPost(db, "r2", question())).rejects.toMatchObject({
      statusCode: 429,
    })
    await expect(removePost(db, "r1", first.id)).rejects.toMatchObject({
      statusCode: 404,
    })
    await addComment(db, "r1", first.id, "মন্তব্য")
    await removePost(db, "r2", first.id)
    const left = await db
      .select()
      .from(schema.postComments)
      .where(eq(schema.postComments.postId, first.id))
    expect(left).toEqual([])
  })

  it("keeps saved items per person and drops unpublished ones", async () => {
    const [doctor] = await db
      .insert(schema.doctors)
      .values({
        slug: "saved",
        fullName: "Saved Doctor",
        degrees: "MBBS",
        publicationStatus: "PUBLISHED",
      })
      .returning()
    const item = { entityType: "doctor" as const, entityId: doctor!.id }
    await saveItem(db, "r1", item)
    await saveItem(db, "r1", item)
    expect(await listMySavedItems(db, "r1")).toMatchObject([
      { ...item, title: "Saved Doctor", slug: "saved" },
    ])
    expect(await listMySavedItems(db, "r2")).toEqual([])
    await expect(
      saveItem(db, "r1", { ...item, entityType: "pharmacy" }),
    ).rejects.toMatchObject({ statusCode: 404 })

    await db
      .update(schema.doctors)
      .set({ publicationStatus: "ARCHIVED" })
      .where(eq(schema.doctors.id, doctor!.id))
    expect(await listMySavedItems(db, "r1")).toEqual([])
    await removeSavedItem(db, "r1", "doctor", doctor!.id)
    const rows = await db
      .select()
      .from(schema.savedItems)
      .where(and(eq(schema.savedItems.userId, "r1")))
    expect(rows).toEqual([])
  })

  it("shows a moderator where the blood is needed", async () => {
    const post = await createPost(db, "r1", bloodRequest)
    const queue = await listCommunityForReview(
      db,
      { id: "mod", role: "MODERATOR" } as AuthUser,
      { page: 1, limit: 50 },
    )
    const body = (id: string) =>
      queue.items.find((item) => item.id === id)?.body
    expect(body(post.id)).toBe("A+, সদর হাসপাতাল, 01812345678")
    const plain = queue.items.find((item) => item.kind === "QUESTION")
    expect(plain?.body).toBe(question().body)
  })
})
