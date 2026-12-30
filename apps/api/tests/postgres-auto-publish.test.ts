import { eq } from "drizzle-orm"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"

import * as schema from "../src/db/schema"
import {
  listContributions,
  listReviews,
} from "../src/modules/admin/moderation/moderation-queue.service"
import { publishWaiting } from "../src/modules/contributions/auto-publish.service"
import { undoUnattended } from "../src/modules/contributions/unattended-publish.service"
import type { AuthUser } from "../src/types/env"
import { needsHumanReader } from "../src/utils/safe-text"
import { pgBin, startMigratedPostgres } from "./helpers/postgres"

type TestDatabase = Awaited<ReturnType<typeof startMigratedPostgres>>
type Payload = Record<string, unknown>

const DAY = 86_400_000
const daysAgo = (days: number) => new Date(Date.now() - days * DAY)
const boss = { id: "boss", role: "ADMIN" } as AuthUser
const page = { page: 1, limit: 50 }
const slots = [
  {
    weekday: "SUN",
    startTimeDhaka: "16:00",
    endTimeDhaka: "18:00",
    isActive: true,
  },
]

describe("text that a person must read first", () => {
  it.each([
    "ডাক্তার খুব ভালো ব্যবহার করেছেন।",
    "বালিয়াডাঙ্গী থেকে এসে ৩০ মিনিট বসতে হয়েছে।",
    "পাঠশালার পাশে, সকাল ৯টা থেকে রাত ৮টা",
    "আচরণ ভালো না, অনেক দেরি হয়।",
    "কুকুরের কামড়ের টিকা এখানে পাওয়া যায়",
    "ফালতু খরচ হয় না",
    "চর্ম ও যৌন রোগ বিশেষজ্ঞ",
    "১৪ (চোদ্দ) তারিখে খোলা, shukrobar chuti",
  ])("lets %s through", (text) => {
    expect(needsHumanReader(text)).toBe(false)
  })

  it.each([
    "এখানে দালালের উৎপাত",
    "লোকটা চোর",
    "সব ভুয়া টেস্ট দেয়",
    "ফোন করুন ০১৭১২-৩৪৫৬৭৮",
    "নম্বর 0561 52 233",
    "see www.example.com",
    "ei daktar FRAUD",
    "ডাক্তার বেয়াদব",
    "কুকুরের বাচ্চা",
    "ora jaliyati kore",
  ])("holds %s", (text) => {
    expect(needsHumanReader(text)).toBe(true)
  })
})

describe.skipIf(!pgBin)("publishing what nobody decided on", () => {
  let server: TestDatabase
  let db: TestDatabase["db"]
  let areaId: string
  let clinicId: string
  let doctorId: string
  let chamberId: string
  let round = 0

  beforeAll(async () => {
    server = await startMigratedPostgres()
    db = server.db
    await db.insert(schema.users).values(
      (
        [
          ["author", 60, "USER"],
          ["fresh", 5, "USER"],
          ["voter", 60, "USER"],
          ["boss", 60, "ADMIN"],
        ] as const
      ).map(([id, age, role]) => ({
        id,
        name: id,
        email: `${id}@example.test`,
        role,
        createdAt: daysAgo(age),
      })),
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

  beforeEach(async () => {
    round += 1
    await db.delete(schema.notifications)
    await db.delete(schema.reviews)
    const [clinic] = await db
      .insert(schema.healthcareFacilities)
      .values({
        slug: `clinic-${round}`,
        name: `Clinic ${round}`,
        facilityType: "clinic_diagnostic",
        upazilaId: areaId,
        openingHours: "সকাল ৯টা থেকে বিকাল ৫টা",
        publicationStatus: "PUBLISHED",
      })
      .returning()
    clinicId = clinic!.id
    const [doctor] = await db
      .insert(schema.doctors)
      .values({
        slug: `doctor-${round}`,
        fullName: "Doctor",
        degrees: "MBBS",
        publicationStatus: "PUBLISHED",
      })
      .returning()
    doctorId = doctor!.id
    const [chamber] = await db
      .insert(schema.doctorChambers)
      .values({ doctorId, chamberName: "Chamber", upazilaId: areaId })
      .returning()
    chamberId = chamber!.id
  })

  async function submit(
    proposedPayload: Payload,
    {
      age = 4,
      by = "author",
      target = ["clinic_diagnostic", clinicId] as [string, string],
    } = {},
  ) {
    const [row] = await db
      .insert(schema.contributions)
      .values({
        submittedByUserId: by,
        category: "correction",
        status: "PENDING",
        targetEntityType: target[0],
        targetEntityId: target[1],
        createdAt: daysAgo(age),
        updatedAt: daysAgo(age),
      })
      .returning()
    await db.insert(schema.stagedRevisions).values({
      contributionId: row!.id,
      baseVersion: 1,
      proposedPayload,
    })
    return row!.id
  }

  const statusOf = async (id: string) =>
    (
      await db
        .select({ status: schema.contributions.status })
        .from(schema.contributions)
        .where(eq(schema.contributions.id, id))
    )[0]?.status

  const clinicHours = async () =>
    (
      await db
        .select({ hours: schema.healthcareFacilities.openingHours })
        .from(schema.healthcareFacilities)
        .where(eq(schema.healthcareFacilities.id, clinicId))
    )[0]?.hours

  const titles = async (userId: string) =>
    (
      await db
        .select()
        .from(schema.notifications)
        .where(eq(schema.notifications.userId, userId))
    ).map(({ title }) => title)

  it("publishes hours after three days, tells both sides, and can undo it", async () => {
    const early = await submit({ openingHours: "সকাল ৮টা" }, { age: 2 })
    expect(await publishWaiting(db)).toEqual({ contributions: 0, reviews: 0 })
    expect(await statusOf(early)).toBe("PENDING")

    const id = await submit({ openingHours: "সকাল ৮টা থেকে রাত ৮টা" })
    expect(await publishWaiting(db)).toEqual({ contributions: 1, reviews: 0 })
    expect(await clinicHours()).toBe("সকাল ৮টা থেকে রাত ৮টা")
    expect(await titles("author")).toEqual([
      "ধন্যবাদ! আপনার দেওয়া তথ্য প্রকাশিত হয়েছে।",
    ])
    expect(await titles("boss")).toHaveLength(1)
    expect(await publishWaiting(db)).toEqual({ contributions: 0, reviews: 0 })

    const listed = await listContributions(db, boss, {
      ...page,
      unattended: "yes",
    })
    expect(listed.items.map((item) => item.id)).toEqual([id])

    await expect(
      undoUnattended(db, { ...boss, role: "USER" }, id),
    ).rejects.toMatchObject({ statusCode: 403 })
    await undoUnattended(db, boss, id)
    expect(await clinicHours()).toBe("সকাল ৯টা থেকে বিকাল ৫টা")
    expect(await statusOf(id)).toBe("REJECTED")
    await expect(undoUnattended(db, boss, id)).rejects.toMatchObject({
      statusCode: 409,
    })
  })

  it("does not undo over a newer change", async () => {
    const id = await submit({ openingHours: "সকাল ৮টা" })
    await publishWaiting(db)
    await db
      .update(schema.healthcareFacilities)
      .set({ openingHours: "২৪ ঘণ্টা", version: 3 })
      .where(eq(schema.healthcareFacilities.id, clinicId))
    await expect(undoUnattended(db, boss, id)).rejects.toMatchObject({
      statusCode: 409,
    })
    expect(await clinicHours()).toBe("২৪ ঘণ্টা")
  })

  it("publishes and undoes chamber days, but not after a no", async () => {
    const target: [string, string] = ["doctor_chamber", chamberId]
    const refused = await submit({ slots }, { target })
    await db.insert(schema.contributionVotes).values({
      contributionId: refused,
      userId: "voter",
      contributionVersion: 1,
      agrees: false,
    })
    await publishWaiting(db)
    expect(await statusOf(refused)).toBe("PENDING")

    const id = await submit({ slots }, { target })
    await publishWaiting(db)
    expect(await statusOf(id)).toBe("APPROVED")
    const current = () =>
      db.$count(
        schema.doctorChamberSlots,
        eq(schema.doctorChamberSlots.chamberId, chamberId),
      )
    expect(await current()).toBe(1)
    await undoUnattended(db, boss, id)
    expect(await current()).toBe(0)
  })

  it("keeps everything a broker could use for an admin", async () => {
    const waiting = [
      await submit({ phonePrimary: "01712345678" }),
      await submit({ openingHours: "সকাল ৮টা", phonePrimary: "01712345678" }),
      await submit({ openingHours: "ফোন ০১৭১২৩৪৫৬৭৮" }),
      await submit({ address: "নতুন জায়গা" }),
      await submit(
        { slots, visitFeeBdt: "900" },
        {
          target: ["doctor_chamber", chamberId],
        },
      ),
      await submit({ degrees: "FCPS" }, { target: ["doctor", doctorId] }),
      await submit(
        { openingHours: "রাত ৮টা" },
        { target: ["blood_bank", clinicId] },
      ),
      // Written when the account was a day old.
      await submit({ openingHours: "রাত ৯টা" }, { by: "fresh" }),
    ]
    const judged = await submit({ openingHours: "রাত ১০টা" })
    await db.insert(schema.moderationDecisions).values({
      entityType: "contribution",
      entityId: judged,
      moderatorUserId: "boss",
      decision: "NEEDS_REVISION",
      reason: "Source missing",
    })
    expect(await publishWaiting(db)).toEqual({ contributions: 0, reviews: 0 })
    for (const id of [...waiting, judged])
      expect(await statusOf(id)).toBe("PENDING")
    expect(await clinicHours()).toBe("সকাল ৯টা থেকে বিকাল ৫টা")
  })

  it("one record that cannot be published does not stop the next", async () => {
    const stale = await submit({ openingHours: "ভোর ৬টা" }, { age: 9 })
    await db
      .update(schema.stagedRevisions)
      .set({ baseVersion: 7 })
      .where(eq(schema.stagedRevisions.contributionId, stale))
    const good = await submit({ openingHours: "সকাল ৭টা" })
    expect(await publishWaiting(db)).toMatchObject({ contributions: 1 })
    expect(await statusOf(stale)).toBe("PENDING")
    expect(await statusOf(good)).toBe("APPROVED")
  })

  it("held reviews do not block the ones behind them", async () => {
    await db.insert(schema.users).values(
      Array.from({ length: 101 }, (_, n) => ({
        id: `crowd-${n}`,
        name: "Crowd",
        email: `crowd-${n}@example.test`,
        createdAt: daysAgo(60),
      })),
    )
    await db.insert(schema.reviews).values(
      Array.from({ length: 101 }, (_, n) => ({
        authorUserId: `crowd-${n}`,
        targetType: "doctor" as const,
        targetId: doctorId,
        rating: 1,
        // The last and newest one is harmless.
        comment: n < 100 ? "একজন দালাল।" : "ভালো লেগেছে।",
        createdAt: daysAgo(n < 100 ? 9 : 4),
        updatedAt: daysAgo(n < 100 ? 9 : 4),
      })),
    )
    expect(await publishWaiting(db)).toEqual({ contributions: 0, reviews: 1 })
  })

  it("publishes a plain review and holds an accusation", async () => {
    const [plain, accusing, young] = await db
      .insert(schema.reviews)
      .values(
        [
          ["ভালো ব্যবহার করেছেন, সময় দিয়েছেন।", "author", 4],
          ["এই ডাক্তার একজন প্রতারক।", "voter", 4],
          ["ভালো লেগেছে।", "boss", 1],
        ].map(([comment, author, age]) => ({
          authorUserId: String(author),
          targetType: "doctor" as const,
          targetId: doctorId,
          rating: 4,
          comment: String(comment),
          status: "PENDING" as const,
          createdAt: daysAgo(Number(age)),
          updatedAt: daysAgo(Number(age)),
        })),
      )
      .returning()
    expect(await publishWaiting(db)).toEqual({ contributions: 0, reviews: 1 })
    const rows = await db.select().from(schema.reviews)
    const byId = new Map(rows.map((row) => [row.id, row]))
    expect(byId.get(plain!.id)).toMatchObject({
      status: "APPROVED",
      publishedAt: expect.any(Date),
    })
    expect(byId.get(accusing!.id)?.status).toBe("PENDING")
    expect(byId.get(young!.id)?.status).toBe("PENDING")
    const listed = await listReviews(db, boss, { ...page, unattended: "yes" })
    expect(listed.items.map(({ id }) => id)).toEqual([plain!.id])
  })
})
