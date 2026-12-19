import { execFileSync } from "node:child_process"
import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { isAbsolute, join } from "node:path"
import { fileURLToPath } from "node:url"

import { eq } from "drizzle-orm"
import { drizzle } from "drizzle-orm/node-postgres"
import { migrate } from "drizzle-orm/node-postgres/migrator"
import { Client } from "pg"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import type { Database } from "../src/db"
import * as schema from "../src/db/schema"
import { moderateContribution, moderateReview } from "../src/modules/admin/moderation/moderation-decisions.service"
import { createContribution } from "../src/modules/contributions/contribution-submission.service"
import { getMyContributionById } from "../src/modules/contributions/contributions.service"
import { createReview } from "../src/modules/reviews/review-submission.service"
import { getPublishedReviewById, getTargetRatingSummary, listMyReviews, updateMyReview } from "../src/modules/reviews/reviews.service"
import { moderator } from "./fixtures/community"

const pgBin = process.env.AROGDISHA_TEST_PG_BIN
const authorId = "postgres-test-user"
const reviewInput = { targetType: "doctor", rating: 4, comment: "Synthetic public review." } as const

describe.skipIf(!pgBin)("isolated PostgreSQL migrations and integrity", () => {
  let directory: string | undefined
  let started = false
  const clients: Client[] = []
  let db: Database
  let concurrentDb: Database

  function pgControl(command: string, args: string[]) {
    return execFileSync(join(pgBin!, command), args, { encoding: "utf8" })
  }

  async function connect(host: string) {
    const client = new Client({ host, port: 5432, user: "phase02", database: "postgres", connectionTimeoutMillis: 5000 })
    clients.push(client)
    await client.connect()
    return drizzle(client, { schema })
  }

  beforeAll(async () => {
    if (!pgBin || !isAbsolute(pgBin)) throw new Error("AROGDISHA_TEST_PG_BIN must be an absolute path")
    directory = mkdtempSync(join(tmpdir(), "arog-pg-"))
    const data = join(directory, "data")
    pgControl("initdb", ["-D", data, "--no-locale", "--encoding=UTF8", "--username=phase02", "--auth=trust"])
    pgControl("pg_ctl", ["-D", data, "-l", join(directory, "postgres.log"), "-o", `-k "${directory}" -c listen_addresses=''`, "-w", "start"])
    started = true

    db = await connect(directory)
    concurrentDb = await connect(directory)
    await migrate(db, { migrationsFolder: fileURLToPath(new URL("../drizzle", import.meta.url)) })
    await db.insert(schema.users).values([
      { id: authorId, name: "Private account name", email: "author@example.test" },
      { id: moderator.id, name: "Test moderator", email: "moderator@example.test", role: "MODERATOR" },
    ])
  }, 30_000)

  afterAll(async () => {
    await Promise.allSettled(clients.map((client) => client.end()))
    if (directory && started) {
      pgControl("pg_ctl", ["-D", join(directory, "data"), "-m", "fast", "-w", "stop"])
    }
    if (directory) rmSync(directory, { recursive: true, force: true })
  }, 15_000)

  it("creates a new directory record once across concurrent approvals and stores owner-visible history", async () => {
    const contribution = await createContribution(db, authorId, {
      category: "doctor",
      proposedPayload: { fullName: "Synthetic PostgreSQL Doctor", degrees: "MBBS" },
    })
    const approval = {
      id: contribution.id,
      expectedVersion: contribution.version,
      decision: "APPROVED",
      reason: "Source checked in test",
    } as const
    const results = await Promise.allSettled([
      moderateContribution(db, moderator, approval),
      moderateContribution(concurrentDb, moderator, approval),
    ])
    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1)
    expect(results).toContainEqual(expect.objectContaining({
      status: "rejected",
      reason: expect.objectContaining({ statusCode: 409 }),
    }))
    const published = await db.select().from(schema.doctors).where(eq(schema.doctors.fullName, "Synthetic PostgreSQL Doctor"))
    expect(published).toHaveLength(1)
    expect(published[0]?.publicationStatus).toBe("PUBLISHED")
    const detail = await getMyContributionById(db, contribution.id, authorId, "USER")
    expect(detail.appliedAt).toBeTruthy()
    expect(detail.moderationHistory).toEqual([{
      decision: "APPROVED", reason: approval.reason, createdAt: expect.any(String),
    }])
  })

  it("enforces review uniqueness in PostgreSQL and shows feedback only to the owner", async () => {
    const [doctor] = await db.insert(schema.doctors).values({
      slug: "review-test-doctor",
      fullName: "Synthetic Review Doctor",
      degrees: "MBBS",
      publicationStatus: "PUBLISHED",
    }).returning()
    const input = { ...reviewInput, targetId: doctor!.id }
    const results = await Promise.allSettled([
      createReview(db, authorId, input),
      createReview(concurrentDb, authorId, input),
    ])
    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1)
    expect(results).toContainEqual(expect.objectContaining({
      status: "rejected",
      reason: expect.objectContaining({ statusCode: 409 }),
    }))
    const [review] = await db.select().from(schema.reviews).where(eq(schema.reviews.targetId, input.targetId))
    await expect(db.insert(schema.reviews).values({
      ...input, authorUserId: authorId,
    })).rejects.toMatchObject({ cause: { code: "23505" } })
    await expect(db.insert(schema.reviews).values({
      ...input, authorUserId: moderator.id, rating: 6,
    })).rejects.toMatchObject({ cause: { code: "23514" } })
    await expect(getTargetRatingSummary(db, "doctor", input.targetId)).resolves.toMatchObject({ totalReviews: 0 })

    const approved = await moderateReview(db, moderator, {
      id: review!.id, decision: "APPROVED", expectedUpdatedAt: review!.createdAt.toISOString(), reason: "Reviewed",
    })
    const publicReview = await getPublishedReviewById(db, review!.id)
    expect(publicReview.authorName).toBe("নাম প্রকাশে অনিচ্ছুক")
    expect(publicReview).not.toHaveProperty("authorUserId")
    await expect(getTargetRatingSummary(db, "doctor", input.targetId)).resolves.toMatchObject({ totalReviews: 1, averageRating: 4 })

    await moderateReview(db, moderator, {
      id: review!.id, decision: "REJECTED", expectedUpdatedAt: approved.updatedAt, reason: "Please revise the visit details",
    })
    await expect(getPublishedReviewById(db, review!.id)).rejects.toMatchObject({ statusCode: 404 })
    const owner = await listMyReviews(db, authorId, { page: 1, limit: 10 })
    expect(owner.items[0]?.rejectionFeedback?.reason).toBe("Please revise the visit details")
    await expect(updateMyReview(db, review!.id, authorId, "USER", { comment: "Revised synthetic review." })).resolves.toMatchObject({
      status: "PENDING", publishedAt: null, rejectionFeedback: null,
    })
  })
})
