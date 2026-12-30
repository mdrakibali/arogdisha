import { eq } from "drizzle-orm"
import { afterAll, beforeAll, describe, expect, it } from "vitest"

import * as schema from "../src/db/schema"
import {
  getHospitalSections,
  updateHospitalSections,
} from "../src/modules/admin/directory/admin-hospital-sections.service"
import { setPrimaryHospital } from "../src/modules/admin/directory/primary-hospital.service"
import { moderateContribution } from "../src/modules/admin/moderation/moderation-decisions.service"
import { executeVerificationDecision } from "../src/modules/admin/verification/admin-verification.service"
import { createContribution } from "../src/modules/contributions/contribution-submission.service"
import { listPublishedFacilities } from "../src/modules/facilities/facilities.service"
import {
  getHospitalProfile,
  listHospitalDepartments,
  listHospitalFees,
} from "../src/modules/hospital/hospital.service"
import { searchDirectory } from "../src/modules/search/search.service"
import { moderator } from "./fixtures/community"
import { pgBin, startMigratedPostgres } from "./helpers/postgres"

const authorId = "hospital-test-author"
type TestDatabase = Awaited<ReturnType<typeof startMigratedPostgres>>

describe.skipIf(!pgBin)("hospital focus and one-step approval", () => {
  let server: TestDatabase
  let db: TestDatabase["db"]
  let firstId: string
  let secondId: string
  let clinicId: string
  let sourceId: string

  beforeAll(async () => {
    server = await startMigratedPostgres()
    db = server.db
    await db.insert(schema.users).values([
      { id: authorId, name: "Author", email: "author@example.test" },
      {
        id: moderator.id,
        name: "Moderator",
        email: "moderator@example.test",
        role: "ADMIN",
      },
    ])
    const [area] = await db
      .insert(schema.upazilas)
      .values({ slug: "sadar", name: "Sadar" })
      .returning()
    const facility = (
      slug: string,
      facilityType: "hospital" | "clinic_diagnostic",
    ) => ({
      slug,
      facilityType,
      name: `Name ${slug}`,
      upazilaId: area!.id,
      publicationStatus: "PUBLISHED" as const,
    })
    const rows = await db
      .insert(schema.healthcareFacilities)
      .values([
        facility("a-first", "hospital"),
        facility("b-second", "hospital"),
        facility("c-clinic", "clinic_diagnostic"),
      ])
      .returning({ id: schema.healthcareFacilities.id })
    ;[firstId, secondId, clinicId] = rows.map((row) => row.id) as [
      string,
      string,
      string,
    ]
    const [source] = await db
      .insert(schema.informationSources)
      .values({ name: "Rate card", sourceType: "PROVIDER_RATE_CARD" })
      .returning()
    sourceId = source!.id
  }, 30_000)

  afterAll(async () => {
    await server?.stop()
  }, 15_000)

  it("leads with the chosen hospital and still serves the others by slug", async () => {
    await expect(
      setPrimaryHospital(db, secondId, moderator.id),
    ).resolves.toMatchObject({ id: secondId, isPrimary: true })
    await expect(getHospitalProfile(db)).resolves.toMatchObject({
      slug: "b-second",
    })
    await expect(getHospitalProfile(db, "a-first")).resolves.toMatchObject({
      id: firstId,
    })
    const list = await listPublishedFacilities(db, { facilityType: "hospital" })
    expect(list.items.map((item) => item.slug)).toEqual(["b-second", "a-first"])

    await setPrimaryHospital(db, firstId, moderator.id)
    const primaries = await db
      .select({ id: schema.healthcareFacilities.id })
      .from(schema.healthcareFacilities)
      .where(eq(schema.healthcareFacilities.isPrimary, true))
    expect(primaries).toEqual([{ id: firstId }])
  })

  it("refuses a clinic, an unknown slug and an unpublished hospital", async () => {
    await expect(
      setPrimaryHospital(db, clinicId, moderator.id),
    ).rejects.toMatchObject({ statusCode: 404 })
    await expect(getHospitalProfile(db, "c-clinic")).rejects.toMatchObject({
      statusCode: 404,
    })
    await expect(
      db
        .update(schema.healthcareFacilities)
        .set({ isPrimary: true })
        .where(eq(schema.healthcareFacilities.id, clinicId)),
    ).rejects.toMatchObject({ cause: { code: "23514" } })
    await db
      .update(schema.healthcareFacilities)
      .set({ publicationStatus: "DRAFT" })
      .where(eq(schema.healthcareFacilities.id, secondId))
    await expect(
      setPrimaryHospital(db, secondId, moderator.id),
    ).rejects.toMatchObject({ statusCode: 409 })
    await expect(getHospitalProfile(db, "b-second")).rejects.toMatchObject({
      statusCode: 404,
    })
  })

  it("keeps fee ids and verification when an unrelated fee is saved", async () => {
    const fee = (serviceName: string, feeBdt: string) => ({
      serviceName,
      feeBdt,
      counterLocation: null,
      sourceId,
    })
    const created = await updateHospitalSections(db, firstId, moderator.id, {
      expectedVersion: (await getHospitalSections(db, firstId)).version,
      departments: [
        {
          name: "Cardiology unit",
          floorOrBuilding: null,
          opdHours: null,
          sortOrder: 0,
        },
      ],
      fees: [fee("Admission", "15"), fee("Ticket", "10")],
    })
    const [admission, ticket] = created.fees
    for (const row of [admission, ticket])
      await executeVerificationDecision(db, moderator, {
        entityType: "hospital_fee",
        entityId: row!.id,
        verificationStatus: "VERIFIED",
        reason: "Checked rate card",
      })
    const saved = await updateHospitalSections(db, firstId, moderator.id, {
      expectedVersion: (await getHospitalSections(db, firstId)).version,
      fees: [
        { id: admission!.id, ...fee("Admission", "20") },
        { id: ticket!.id, ...fee("Ticket", "10.00") },
        fee("X-ray", "200"),
      ],
    })
    expect(saved.fees.map((row) => row.id)).toEqual(
      expect.arrayContaining([admission!.id, ticket!.id]),
    )
    await expect(listHospitalFees(db)).resolves.toMatchObject([
      { id: admission!.id, feeBdt: null },
      { id: ticket!.id, feeBdt: "10.00" },
      { serviceName: "X-ray", feeBdt: null },
    ])
    await expect(listHospitalDepartments(db)).resolves.toHaveLength(1)
    await expect(
      updateHospitalSections(db, firstId, moderator.id, {
        expectedVersion: saved.version,
        fees: [{ id: secondId, ...fee("Foreign", "1") }],
      }),
    ).rejects.toMatchObject({ statusCode: 400 })
  })

  it("publishes a corrected test price in one step when the moderator verifies it", async () => {
    const [test] = await db
      .insert(schema.medicalTests)
      .values({
        slug: "cbc",
        category: "blood",
        name: "Complete count",
        keywords: ["রক্ত"],
      })
      .returning()
    const [price] = await db
      .insert(schema.testPrices)
      .values({ facilityId: clinicId, testId: test!.id, priceBdt: "400" })
      .returning()
    const propose = (userId = authorId) =>
      createContribution(db, userId, {
        category: "correction",
        targetEntityType: "test_price",
        targetEntityId: price!.id,
        proposedPayload: { priceBdt: 450 },
      })
    const proposal = await propose()
    const decision = {
      id: proposal.id,
      expectedVersion: proposal.version,
      decision: "APPROVED",
      reason: "Matches the printed rate card",
    } as const
    await expect(
      moderateContribution(db, moderator, decision),
    ).rejects.toMatchObject({ statusCode: 409 })
    await moderateContribution(db, moderator, {
      ...decision,
      sourceId,
      markVerified: true,
    })
    const [updated] = await db
      .select()
      .from(schema.testPrices)
      .where(eq(schema.testPrices.id, price!.id))
    expect(updated).toMatchObject({
      priceBdt: "450.00",
      sourceId,
      verificationStatus: "VERIFIED",
      lastVerifiedAt: expect.any(Date),
    })

    // The only admin can also decide on what they sent in themselves.
    const own = await propose(moderator.id)
    await expect(
      moderateContribution(db, moderator, {
        id: own.id,
        expectedVersion: own.version,
        decision: "REJECTED",
        reason: "Sent in as a trial",
      }),
    ).resolves.toMatchObject({ status: "REJECTED" })
  })

  it("verifies a new doctor together with the chamber it brings", async () => {
    const [specialty] = await db
      .insert(schema.specialties)
      .values({ slug: "cardiology", name: "হৃদরোগ" })
      .returning()
    const proposal = await createContribution(db, authorId, {
      category: "doctor",
      proposedPayload: {
        fullName: "Synthetic Doctor",
        degrees: "MBBS",
        specialtyIds: [specialty!.id],
        chambers: [
          {
            facilityId: clinicId,
            serialPhone: "01700000000",
            visitFeeBdt: "500",
            slots: [
              {
                weekday: "SAT",
                startTimeDhaka: "16:00",
                endTimeDhaka: "19:00",
                isActive: true,
              },
            ],
          },
        ],
      },
    })
    await moderateContribution(db, moderator, {
      id: proposal.id,
      expectedVersion: proposal.version,
      decision: "APPROVED",
      reason: "Checked the chamber signboard",
      sourceId,
      markVerified: true,
    })
    const [doctor] = await db.select().from(schema.doctors)
    const [chamber] = await db.select().from(schema.doctorChambers)
    expect(doctor).toMatchObject({ verificationStatus: "VERIFIED", sourceId })
    expect(chamber).toMatchObject({
      verificationStatus: "VERIFIED",
      visitFeeBdt: "500.00",
    })
  })

  it("finds doctors by specialty, hospitals by department and tests by keyword", async () => {
    const types = async (q: string) =>
      (await searchDirectory(db, { q, limit: 10 })).map(
        (item) => item.entityType,
      )
    await expect(types("হৃদরোগ")).resolves.toEqual(["doctor"])
    await expect(types("cardiology unit")).resolves.toEqual(["hospital"])
    await expect(types("রক্ত")).resolves.toEqual(["test"])
  })
})
