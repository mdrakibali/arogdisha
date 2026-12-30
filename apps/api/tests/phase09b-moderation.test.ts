import { describe, expect, it } from "vitest"

import {
  moderateContribution,
  moderateReview,
} from "../src/modules/admin/moderation/moderation-decisions.service"
import {
  getModerationContribution,
  listReviews,
} from "../src/modules/admin/moderation/moderation-queue.service"
import {
  contribution,
  databaseFixture,
  date,
  id,
  moderator,
  review,
  revision,
  targetId,
} from "./fixtures/community"

describe("moderation revision and access checks", () => {
  it("keeps the queue, details and decisions for admins", async () => {
    const person = { ...moderator, role: "USER" } as const
    const { db, queries } = databaseFixture()
    const forbidden = { statusCode: 403 }
    await expect(
      getModerationContribution(db, person, id),
    ).rejects.toMatchObject(forbidden)
    await expect(
      listReviews(db, person, { page: 1, limit: 10 }),
    ).rejects.toMatchObject(forbidden)
    await expect(
      moderateReview(db, person, {
        id,
        decision: "APPROVED",
        expectedUpdatedAt: date,
        reason: "Reviewed",
      }),
    ).rejects.toMatchObject(forbidden)
    expect(queries.some(({ sql }) => sql.startsWith("update"))).toBe(false)
  })

  it("applies the correction, marks the stage and status, and writes an audit decision in one transaction", async () => {
    const { db, queries } = databaseFixture(
      [contribution()],
      [revision({ workplace: "Demo" })],
      [[targetId]],
      [],
      [contribution("APPROVED", 2)],
      [],
      [],
    )
    await expect(
      moderateContribution(db, moderator, {
        id,
        expectedVersion: 1,
        reason: "Verified source",
        decision: "APPROVED",
      }),
    ).resolves.toMatchObject({ id, version: 2, status: "APPROVED" })
    expect(
      queries.map(({ sql }) => sql.split(" ").slice(0, 3).join(" ")),
    ).toEqual([
      "begin",
      'select "id", "submitted_by_user_id",',
      'select "id", "contribution_id",',
      'update "doctors" set',
      'update "staged_revisions" set',
      'update "contributions" set',
      'insert into "moderation_decisions"',
      'insert into "audit_events"',
      'insert into "notifications"',
      "commit",
    ])
  })

  it("rolls back when the audit insert fails and leaves unsupported approvals unapplied", async () => {
    const fixture = databaseFixture(
      [contribution()],
      [revision({ workplace: "Demo" })],
      [[targetId]],
      [],
      [contribution("APPROVED", 2)],
      [],
      new Error("audit write failed"),
    )
    const input = {
      id,
      expectedVersion: 1,
      reason: "Verified source",
      decision: "APPROVED",
    } as const
    await expect(
      moderateContribution(fixture.db, moderator, input),
    ).rejects.toMatchObject({
      cause: expect.objectContaining({ message: "audit write failed" }),
    })
    expect(fixture.queries.at(-1)?.sql).toBe("rollback")
    const unsupported = databaseFixture(
      [contribution()],
      [revision({ chamberName: "Unresolved chamber" })],
    )
    await expect(
      moderateContribution(unsupported.db, moderator, input),
    ).rejects.toMatchObject({ statusCode: 409 })
    expect(
      unsupported.queries.some(({ sql }) => sql.startsWith("update")),
    ).toBe(false)
  })

  it("requires an approved source selection before applying a diagnostic price", async () => {
    const row = contribution()
    row[3] = "test_price"
    const { db, queries } = databaseFixture(
      [row],
      [revision({ priceBdt: "55.00" })],
    )
    await expect(
      moderateContribution(db, moderator, {
        id,
        expectedVersion: 1,
        reason: "No linked source",
        decision: "APPROVED",
      }),
    ).rejects.toMatchObject({ statusCode: 409 })
    expect(queries.some(({ sql }) => sql.startsWith("update"))).toBe(false)
    expect(queries.at(-1)?.sql).toBe("rollback")
  })

  it("rejects a decision on an older version of a review", async () => {
    const stale = databaseFixture([review("PENDING")])
    await expect(
      moderateReview(stale.db, moderator, {
        id,
        decision: "APPROVED",
        expectedUpdatedAt: "2025-01-01T00:00:00.000Z",
        reason: "Reviewed",
      }),
    ).rejects.toMatchObject({ statusCode: 409 })
  })
})
