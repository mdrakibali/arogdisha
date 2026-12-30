import type { ContributionSubmission } from "@arogdisha/contracts"
import { eq } from "drizzle-orm"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"

import * as schema from "../src/db/schema"
import {
  listChamberProposals,
  voteOnProposal,
} from "../src/modules/contributions/chamber-proposals.service"
import { createContribution } from "../src/modules/contributions/contribution-submission.service"
import { updateMyContribution } from "../src/modules/contributions/contributions.service"
import { undoUnattended } from "../src/modules/contributions/unattended-publish.service"
import type { AuthUser } from "../src/types/env"
import { pgBin, startMigratedPostgres } from "./helpers/postgres"

type TestDatabase = Awaited<ReturnType<typeof startMigratedPostgres>>

const slots = [
  {
    weekday: "SUN" as const,
    startTimeDhaka: "16:00",
    endTimeDhaka: "18:00",
    isActive: true,
  },
]

describe.skipIf(!pgBin)("chamber times confirmed by other people", () => {
  let server: TestDatabase
  let db: TestDatabase["db"]
  let areaId: string
  let doctorId: string
  let chamberId: string
  let round = 0

  beforeAll(async () => {
    server = await startMigratedPostgres()
    db = server.db
    const old = new Date("2026-01-01T00:00:00Z")
    await db.insert(schema.users).values(
      ["author", "first", "second", "third", "newcomer"].map((id) => ({
        id,
        name: id,
        email: `${id}@example.test`,
        createdAt: id === "newcomer" ? new Date() : old,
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

  const propose = (
    proposedPayload: ContributionSubmission["proposedPayload"],
  ) =>
    createContribution(db, "author", {
      category: "correction",
      targetEntityType: "doctor_chamber",
      targetEntityId: chamberId,
      sourceNote: "Notice at the chamber",
      proposedPayload,
    })
  const currentSlots = () =>
    db
      .select()
      .from(schema.doctorChamberSlots)
      .where(eq(schema.doctorChamberSlots.chamberId, chamberId))

  it("publishes a new time after two other people agree", async () => {
    const proposal = await propose({ slots })
    const first = await voteOnProposal(db, "first", proposal.id, {
      agrees: true,
      expectedVersion: 1,
    })
    expect(first).toEqual({ published: false, agreed: 1 })
    // The same person twice still counts once.
    await voteOnProposal(db, "first", proposal.id, {
      agrees: true,
      expectedVersion: 1,
    })
    expect(await currentSlots()).toEqual([])
    const [waiting] = await listChamberProposals(db, doctorId)
    expect(waiting).toMatchObject({ id: proposal.id, agreed: 1, needed: 2 })
    expect(JSON.stringify(waiting)).not.toMatch(/author|Notice/)

    await expect(
      voteOnProposal(db, "second", proposal.id, {
        agrees: true,
        expectedVersion: 1,
      }),
    ).resolves.toEqual({ published: true, agreed: 2 })
    expect(await currentSlots()).toMatchObject([{ weekday: "SUN" }])
    expect(await listChamberProposals(db, doctorId)).toEqual([])
    const [chamber] = await db
      .select()
      .from(schema.doctorChambers)
      .where(eq(schema.doctorChambers.id, chamberId))
    expect(chamber?.verificationStatus).toBe("NEEDS_REVERIFICATION")
    // Published as it is, without a label about who said it.
    expect(chamber?.sourceId).toBeNull()
    const [event] = await db
      .select()
      .from(schema.auditEvents)
      .where(eq(schema.auditEvents.entityId, proposal.id))
    expect(event).toMatchObject({
      action: "CONTRIBUTION_COMMUNITY_APPROVED",
      metadata: expect.objectContaining({
        targetId: chamberId,
        votes: 2,
        previous: { slots: [] },
        version: expect.any(Number),
      }),
    })

    await undoUnattended(
      db,
      { id: "first", role: "ADMIN" } as AuthUser,
      proposal.id,
    )
    expect(await currentSlots()).toEqual([])
  })

  it("leaves the decision to an admin after one no", async () => {
    const proposal = await propose({ slots })
    for (const [voter, agrees] of [
      ["first", false],
      ["second", true],
      ["third", true],
    ] as const)
      await expect(
        voteOnProposal(db, voter, proposal.id, { agrees, expectedVersion: 1 }),
      ).resolves.toMatchObject({ published: false })
    expect(await currentSlots()).toEqual([])
  })

  it("never shows or publishes a phone number this way", async () => {
    const proposal = await propose({ slots, serialPhone: "01700000000" })
    const waiting = await listChamberProposals(db, doctorId)
    expect(waiting).toMatchObject([{ slots: null }])
    expect(JSON.stringify(waiting)).not.toContain("01700000000")
    await expect(
      voteOnProposal(db, "first", proposal.id, {
        agrees: true,
        expectedVersion: 1,
      }),
    ).rejects.toMatchObject({ statusCode: 409 })
  })

  it("refuses the author, a new account and a stale version", async () => {
    const proposal = await propose({ slots })
    const vote = (userId: string, expectedVersion = 1) =>
      voteOnProposal(db, userId, proposal.id, { agrees: true, expectedVersion })
    await expect(vote("author")).rejects.toMatchObject({ statusCode: 403 })
    await expect(vote("newcomer")).rejects.toMatchObject({ statusCode: 403 })
    await vote("first")
    await updateMyContribution(db, proposal.id, "author", "USER", {
      proposedPayload: { slots: [{ ...slots[0]!, weekday: "MON" }] },
    })
    await expect(vote("second")).rejects.toMatchObject({ statusCode: 409 })
    // The earlier yes was for another time, so it no longer counts.
    await expect(vote("second", 2)).resolves.toEqual({
      published: false,
      agreed: 1,
    })
  })

  it("trusts a contributor whose changes were approved before", async () => {
    const past = await db
      .insert(schema.contributions)
      .values(
        Array.from({ length: 5 }, () => ({
          submittedByUserId: "author",
          category: "correction" as const,
          status: "APPROVED" as const,
        })),
      )
      .returning({ id: schema.contributions.id })
    await db.insert(schema.moderationDecisions).values(
      past.map(({ id }) => ({
        entityType: "contribution",
        entityId: id,
        moderatorUserId: "third",
        decision: "APPROVED",
        reason: "Checked",
      })),
    )
    const proposal = await propose({ slots })
    await expect(
      voteOnProposal(db, "first", proposal.id, {
        agrees: true,
        expectedVersion: 1,
      }),
    ).resolves.toEqual({ published: true, agreed: 1 })
  })

  it("needs one vote when an admin proposed the time", async () => {
    await db.insert(schema.users).values({
      id: "raised",
      name: "raised",
      email: "raised@example.test",
      role: "ADMIN",
    })
    const proposal = await createContribution(db, "raised", {
      category: "correction",
      targetEntityType: "doctor_chamber",
      targetEntityId: chamberId,
      sourceNote: "Notice at the chamber",
      proposedPayload: { slots },
    })
    await expect(
      voteOnProposal(db, "first", proposal.id, {
        agrees: true,
        expectedVersion: 1,
      }),
    ).resolves.toEqual({ published: true, agreed: 1 })
  })
})
