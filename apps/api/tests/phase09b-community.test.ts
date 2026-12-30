import {
  ContributionDetailSchema,
  ContributionUpdateSchema,
  MyReviewItemSchema,
  ReviewUpdateSchema,
} from "@arogdisha/contracts"
import { describe, expect, it } from "vitest"

import { createContribution } from "../src/modules/contributions/contribution-submission.service"

import {
  getMyContributionById,
  listMyContributions,
  updateMyContribution,
  withdrawMyContribution,
} from "../src/modules/contributions/contributions.service"
import {
  deleteMyReview,
  getTargetRatingSummary,
  listMyReviews,
  updateMyReview,
} from "../src/modules/reviews/reviews.service"

import {
  author,
  contribution,
  databaseFixture,
  date,
  id,
  review,
  revision,
  targetId,
} from "./fixtures/community"

describe("owner review lifecycle", () => {
  it("uses the session author and status for both count and page, with an owner-safe DTO", async () => {
    const { db, queries } = databaseFixture([[1]], [review()])
    const page = await listMyReviews(db, author, {
      page: 1,
      limit: 10,
      status: "APPROVED",
    })
    expect(page.meta.total).toBe(1)
    expect(MyReviewItemSchema.parse(page.items[0]).updatedAt).toBe(date)
    expect(page.items[0]).not.toHaveProperty("redactedComment")
    expect(page.items[0]).not.toHaveProperty("authorUserId")
    expect(queries).toHaveLength(2)
    for (const query of queries) {
      expect(query.sql).toContain('"reviews"."deleted_at" is null')
      expect(query.params).toEqual(expect.arrayContaining([author, "APPROVED"]))
    }
  })

  it("checks ownership even for elevated roles and republishes only after re-moderation", async () => {
    const rejected = databaseFixture([review()])
    await expect(
      updateMyReview(rejected.db, id, "other", "ADMIN", { rating: 3 }),
    ).rejects.toMatchObject({ statusCode: 403 })
    expect(rejected.queries.at(-1)?.sql).toBe("rollback")

    const accepted = databaseFixture(
      [review()],
      [[targetId]],
      [review("PENDING")],
    )
    await expect(
      updateMyReview(accepted.db, id, author, "USER", {
        comment: "An updated review",
      }),
    ).resolves.toMatchObject({ status: "PENDING" })
    const update = accepted.queries.find(({ sql }) =>
      sql.startsWith('update "reviews"'),
    )
    expect(update?.params).toEqual(
      expect.arrayContaining(["An updated review", "PENDING", null]),
    )
    expect(update?.sql).toContain('"redacted_comment"')
    expect(ReviewUpdateSchema.safeParse({ status: "APPROVED" }).success).toBe(
      false,
    )
    expect(ReviewUpdateSchema.safeParse({}).success).toBe(false)
  })

  it("binds soft deletion to the author and excludes deleted or pending ratings", async () => {
    const rejected = databaseFixture([])
    await expect(
      deleteMyReview(rejected.db, id, "other"),
    ).rejects.toMatchObject({ statusCode: 404 })
    const accepted = databaseFixture([[id]])
    await expect(deleteMyReview(accepted.db, id, author)).resolves.toEqual({
      id,
      deleted: true,
    })
    expect(accepted.queries[0]?.sql).toContain('"reviews"."author_user_id"')
    expect(accepted.queries[0]?.params).toContain(author)

    const rating = databaseFixture(
      [[targetId]],
      [
        [4, 2],
        [5, 1],
      ],
    )
    await expect(
      getTargetRatingSummary(rating.db, "doctor", targetId),
    ).resolves.toMatchObject({ totalReviews: 3, averageRating: 4.3 })
    expect(rating.queries[1]?.sql).toContain('"reviews"."deleted_at" is null')
    expect(rating.queries[1]?.params).toContain("APPROVED")
  })
})

describe("owner contribution lifecycle", () => {
  it("filters the owner's list by status/category and returns current correction conflicts", async () => {
    const { db, queries } = databaseFixture(
      [[1]],
      [contribution()],
      [contribution()],
      [revision({ workplace: "Demo" })],
      [[2]],
      [["NEEDS_REVISION", "Please confirm the source", date]],
    )
    const page = await listMyContributions(db, author, {
      page: 1,
      limit: 10,
      status: "PENDING",
      category: "correction",
    })
    expect(page.items[0]).toMatchObject({ id, status: "PENDING" })
    expect(queries[0]?.params).toEqual([author, "PENDING", "correction"])
    const detail = ContributionDetailSchema.parse(
      await getMyContributionById(db, id, author, "USER"),
    )
    expect(detail).toMatchObject({
      conflict: true,
      proposedPayload: { workplace: "Demo" },
      moderationHistory: [
        {
          decision: "NEEDS_REVISION",
          reason: "Please confirm the source",
          createdAt: date,
        },
      ],
    })
    expect(detail).not.toHaveProperty("moderatorUserId")
    expect(detail).not.toHaveProperty("reason")
  })

  it("rejects a missing published target before accepting a proposed correction", async () => {
    const { db, queries } = databaseFixture([])
    await expect(
      createContribution(db, author, {
        category: "correction",
        targetEntityType: "doctor",
        targetEntityId: targetId,
        proposedPayload: { workplace: "Demo" },
      }),
    ).rejects.toMatchObject({ statusCode: 404 })
    expect(queries.at(-1)?.sql).toBe("rollback")
    expect(queries.every(({ sql }) => !sql.startsWith("insert"))).toBe(true)
  })

  it("blocks cross-user detail/edit/withdraw and rejects finalized edits", async () => {
    const otherRead = databaseFixture(
      [contribution()],
      [revision({ workplace: "Demo" })],
    )
    await expect(
      getMyContributionById(otherRead.db, id, "other", "MODERATOR"),
    ).rejects.toMatchObject({ statusCode: 403 })
    const otherEdit = databaseFixture([contribution()])
    await expect(
      updateMyContribution(otherEdit.db, id, "other", "ADMIN", {
        sourceNote: "Demo",
      }),
    ).rejects.toMatchObject({ statusCode: 403 })
    const otherWithdraw = databaseFixture([contribution()])
    await expect(
      withdrawMyContribution(otherWithdraw.db, id, "other", "ADMIN"),
    ).rejects.toMatchObject({ statusCode: 403 })
    const approved = databaseFixture([contribution("APPROVED")])
    await expect(
      updateMyContribution(approved.db, id, author, "USER", {
        sourceNote: "Demo",
      }),
    ).rejects.toMatchObject({ statusCode: 409 })
    expect(
      ContributionUpdateSchema.safeParse({ status: "APPROVED" }).success,
    ).toBe(false)
  })

  it("withdraws only its expected version without touching the published record", async () => {
    const { db, queries } = databaseFixture(
      [contribution()],
      [contribution("WITHDRAWN", 2)],
    )
    await expect(
      withdrawMyContribution(db, id, author, "USER"),
    ).resolves.toMatchObject({ status: "WITHDRAWN", version: 2 })
    expect(queries[1]?.sql).toContain('"contributions"."version" =')
    expect(queries).toHaveLength(2)
  })

  it("resubmits an eligible contribution against an explicitly confirmed target version", async () => {
    const refreshedRevision = revision({ workplace: "Demo after rebase" })
    refreshedRevision[2] = 2
    const { db, queries } = databaseFixture(
      [contribution("NEEDS_REVISION", 2)],
      [[2]],
      [contribution("PENDING", 3)],
      [[id]],
      // No staff to tell.
      [],
      [contribution("PENDING", 3)],
      [refreshedRevision],
      [[2]],
    )
    await expect(
      updateMyContribution(db, id, author, "USER", {
        expectedVersion: 2,
        baseVersion: 2,
        proposedPayload: { workplace: "Demo after rebase" },
      }),
    ).resolves.toMatchObject({
      status: "PENDING",
      version: 3,
      baseVersion: 2,
      currentTargetVersion: 2,
      conflict: false,
    })
    expect(queries.some(({ sql }) => sql.startsWith('update "doctors"'))).toBe(
      false,
    )
    expect(queries.at(-1)?.sql).toBe("commit")
  })
})
