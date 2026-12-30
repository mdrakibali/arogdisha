import { and, eq } from "drizzle-orm"
import { Hono } from "hono"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import * as schema from "../src/db/schema"
import {
  decideCommunityContent,
  listCommunityForReview,
} from "../src/modules/admin/community/admin-community.service"
import bloodDonorsRouter from "../src/modules/blood-donors/blood-donors.routes"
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
import {
  countUnreadNotifications,
  listMyNotifications,
  markMyNotificationsRead,
  notifyUsers,
} from "../src/modules/notifications/notifications.service"
import {
  listMySavedItems,
  removeSavedItem,
  saveItem,
} from "../src/modules/saved-items/saved-items.service"
import type { AppContext, AuthUser } from "../src/types/env"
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
  showPhoto: true,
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
    await db.insert(schema.upazilas).values({ slug: "sadar", name: "Sadar" })
  }, 30_000)

  afterAll(async () => {
    await server?.stop()
  }, 15_000)

  const unread = async (userId: string) =>
    (await countUnreadNotifications(db, userId)).unread
  const titles = async (userId: string) =>
    (await listMyNotifications(db, userId, page)).items.map(
      (item) => item.title,
    )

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

  it("filters donors by group and by who can give today", async () => {
    const groups = async (query: object) =>
      (await listBloodDonors(db, { ...page, ...query })).items.map(
        (item) => item.bloodGroup,
      )
    expect(await groups({ bloodGroup: "A+" })).toEqual(["A+"])
    // This donor is still resting.
    expect(await groups({ bloodGroup: "A+", ready: "yes" })).toEqual([])
    expect(await groups({ bloodGroup: "O-", ready: "yes" })).toEqual(["O-"])
  })

  it("keeps a hidden photo off the list", async () => {
    const image = "https://lh3.googleusercontent.com/a/photo"
    await db
      .update(schema.users)
      .set({ image })
      .where(eq(schema.users.id, "ready"))
    const photo = async () =>
      (await listBloodDonors(db, { ...page, bloodGroup: "O-" })).items[0]
        ?.imageUrl
    const own = { ...donor, bloodGroup: "O-" as const }
    expect(await photo()).toBe(image)
    await saveMyDonorProfile(db, "ready", { ...own, showPhoto: false })
    expect(await photo()).toBeNull()
    await saveMyDonorProfile(db, "ready", own)
    expect(await photo()).toBe(image)
  })

  it("lists own posts and posts that still wait", async () => {
    const waiting = await createPost(db, "r1", {
      ...bloodRequest,
      blood: { ...bloodRequest.blood, bloodGroup: "AB-" },
    })
    const ids = async (viewer: string | null, query: object) =>
      (await listPosts(db, viewer, { ...page, ...query })).items.map(
        (item) => item.id,
      )
    expect(await ids("r1", { mine: "yes" })).toEqual([waiting.id])
    await expect(ids(null, { mine: "yes" })).rejects.toMatchObject({
      statusCode: 401,
    })
    // The settled request of the first test is left out.
    expect(await ids(null, { kind: "BLOOD", open: "yes" })).toEqual([
      waiting.id,
    ])
    await removePost(db, "r1", waiting.id)
  })

  it("shows the donor's photo and keeps numbers out of the list", async () => {
    const photo = "https://lh3.googleusercontent.com/a/photo=s96-c"
    const setImage = (image: string) =>
      db.update(schema.users).set({ image }).where(eq(schema.users.id, "wrong"))
    const list = async () => (await listBloodDonors(db, page)).items
    await setImage(photo)
    const items = await list()
    expect(items).toHaveLength(3)
    expect(JSON.stringify(items)).not.toContain("01712345678")
    expect(items.at(-1)?.readyOn).toBe(inDays(90))
    const imageOf = (rows: typeof items) =>
      rows.find((item) => item.bloodGroup === "B+")?.imageUrl
    expect(imageOf(items)).toBe(photo)
    await setImage("http://plain.example/photo.png")
    expect(imageOf(await list())).toBeNull()
  })

  it("gives a number without a login and tells the donor once a day", async () => {
    const { items } = await listBloodDonors(db, page)
    const target = items.find((item) => item.bloodGroup === "B+")!
    const app = new Hono<AppContext>()
    app.use("*", async (c, next) => {
      c.set("db", db)
      await next()
    })
    app.route("/donors", bloodDonorsRouter)
    const response = await app.request(`/donors/${target.id}/contact`, {
      method: "POST",
    })
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({
      data: { phone: "01712345678" },
    })
    expect(await unread("wrong")).toBe(0)

    await openDonorContact(db, "asker", target.id)
    await openDonorContact(db, "asker", target.id)
    expect(await unread("wrong")).toBe(1)

    await saveMyDonorProfile(db, "wrong", {
      ...donor,
      bloodGroup: "B+",
      isAvailable: false,
    })
    await expect(openDonorContact(db, null, target.id)).rejects.toMatchObject({
      statusCode: 404,
    })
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
    expect(await titles("asker")).toEqual(["Name r1 আপনার পোস্টে কমেন্ট করেছেন।"])
    expect(await titles("r1")).toEqual([
      "প্রশ্নকারী নিজের পোস্টে উত্তর দিয়েছেন। আপনিও সেখানে কমেন্ট করেছিলেন।",
    ])

    await setHelpful(db, "r1", post.id, true)
    const marked = await setHelpful(db, "r1", post.id, true)
    expect(marked).toMatchObject({ helpfulCount: 1, markedHelpful: true })
  })

  it("tells who commented and who liked, once each", async () => {
    await markMyNotificationsRead(db, "asker")
    const post = await createPost(db, "asker", {
      ...question("কোথায় এক্সরে করাব?"),
      hideName: false,
    })
    await addComment(db, "r2", post.id, "হাসপাতালের নিচতলায়।")
    await addComment(db, "r2", post.id, "সকালে যাবেন।")
    await setHelpful(db, "r2", post.id, true)
    await setHelpful(db, "r2", post.id, false)
    await setHelpful(db, "r2", post.id, true)
    await setHelpful(db, "asker", post.id, true)
    const news = [
      "Name r2 আপনার পোস্টে লাইক দিয়েছেন।",
      "Name r2 আপনার পোস্টে কমেন্ট করেছেন।",
    ]
    expect((await titles("asker")).slice(0, 2)).toEqual(news)
    expect(await unread("asker")).toBe(2)

    // After reading, a new comment is news again. The same like is not.
    await markMyNotificationsRead(db, "asker")
    await setHelpful(db, "r2", post.id, false)
    await setHelpful(db, "r2", post.id, true)
    expect(await unread("asker")).toBe(0)
    await addComment(db, "r2", post.id, "টিকিট লাগবে।")
    expect(await unread("asker")).toBe(1)

    await addComment(db, "r3", post.id, "ধন্যবাদ।")
    expect((await titles("r2"))[0]).toBe(
      "আপনি যে পোস্টে কমেন্ট করেছেন, সেখানে Name r3 কমেন্ট করেছেন।",
    )
    expect(await unread("r3")).toBe(0)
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
    // Deleting does not give the turn back.
    await expect(createPost(db, "r2", question())).rejects.toMatchObject({
      statusCode: 429,
    })
    const left = await db
      .select()
      .from(schema.postComments)
      .where(eq(schema.postComments.postId, first.id))
    expect(left).toEqual([])
  })

  it("counts notices apart from the list and pages through own ones", async () => {
    await notifyUsers(db, ["mod", "mod", "mod", "r1"], {
      title: "নতুন খবর",
      href: "/community",
    })
    expect(await unread("mod")).toBe(3)
    const first = await listMyNotifications(db, "mod", { page: 1, limit: 2 })
    const second = await listMyNotifications(db, "mod", { page: 2, limit: 2 })
    expect(first.meta).toMatchObject({ total: 3, hasMore: true })
    expect(second.meta.hasMore).toBe(false)
    const ids = [...first.items, ...second.items].map((item) => item.id)
    expect(new Set(ids).size).toBe(3)

    const others = await unread("r1")
    await markMyNotificationsRead(db, "mod")
    expect(await unread("mod")).toBe(0)
    expect(await unread("r1")).toBe(others)
    const read = await listMyNotifications(db, "mod", { page: 1, limit: 10 })
    expect(read.items.every((item) => item.isRead)).toBe(true)
  })

  it("takes a suspended person off the donor list", async () => {
    const setStatus = (status: "ACTIVE" | "SUSPENDED") =>
      db
        .update(schema.users)
        .set({ status })
        .where(eq(schema.users.id, "ready"))
    const list = () => listBloodDonors(db, { ...page, bloodGroup: "O-" })
    const [target] = (await list()).items
    await setStatus("SUSPENDED")
    const hidden = await list()
    expect(hidden.items).toEqual([])
    expect(hidden.meta.total).toBe(0)
    await expect(openDonorContact(db, null, target!.id)).rejects.toMatchObject({
      statusCode: 404,
    })
    const before = await unread("ready")
    await createPost(db, "asker", bloodRequest)
    expect(await unread("ready")).toBe(before)
    await setStatus("ACTIVE")
  })

  it("refuses a phone number as a donor's name", async () => {
    await expect(
      saveMyDonorProfile(db, "ready", {
        ...donor,
        bloodGroup: "O-",
        displayName: "রহিম ০১৭১২৩৪৫৬৭৮",
      }),
    ).rejects.toMatchObject({ statusCode: 400 })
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
