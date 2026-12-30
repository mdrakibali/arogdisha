import {
  AdminChamberSlotInputSchema,
  AdminDoctorUpdateSchema,
  AdminFacilityUpdateSchema,
  AdminTestPriceUpsertSchema,
} from "@arogdisha/contracts"
import { describe, expect, it } from "vitest"

import { app } from "../src/app"
import { assertDirectoryScope } from "../src/modules/admin/directory/directory-scope"
import { findActiveChambersByDoctorIds } from "../src/modules/doctors/chambers.repository"
import { searchDirectory } from "../src/modules/search/search.service"
import { SearchQuerySchema } from "../src/modules/search/search.validation"
import { updateTestPriceWithHistory } from "../src/modules/tests/price-history.service"
import { listTestPricesByTestId } from "../src/modules/tests/tests.service"

import { databaseFixture } from "./helpers/pg-fixture"

const id = "12345678-1234-4abc-abcd-123456789abc"

describe("healthcare directory regression", () => {
  it("requires a public facility or a standalone chamber on doctor detail", async () => {
    const { db, queries } = databaseFixture([])
    await findActiveChambersByDoctorIds(db, [id])

    expect(queries[0]?.query).toContain(
      '"healthcare_facilities"."publication_status"',
    )
    expect(queries[0]?.query).toContain(
      '"healthcare_facilities"."deleted_at" is null',
    )
    expect(queries[0]?.query).toContain(
      '"doctor_chambers"."facility_id" is null or "healthcare_facilities"."id" is not null',
    )
    expect(queries[0]?.params).toContain("PUBLISHED")
  })

  it("uses chamber geography for doctor search while excluding hidden linked facilities", async () => {
    const { db, queries } = databaseFixture([])
    await searchDirectory(db, {
      type: "doctor",
      q: "Demo",
      upazila: "pirganj",
      limit: 25,
    })

    expect(queries[0]?.query).toContain(
      '"upazilas"."id" = "doctor_chambers"."upazila_id"',
    )
    expect(queries[0]?.query).toContain(
      '"doctor_chambers"."facility_id" is null or exists',
    )
    expect(queries[0]?.params).toEqual(
      expect.arrayContaining(["pirganj", "PUBLISHED", 25]),
    )
  })

  it("normalizes the previously accepted upazila display names to database slugs", () => {
    expect(
      SearchQuerySchema.parse({ q: "demo", upazila: "Pirganj" }).upazila,
    ).toBe("pirganj")
    expect(
      SearchQuerySchema.parse({ q: "demo", upazila: "pirganj" }).upazila,
    ).toBe("pirganj")
  })

  it("uses published local offerings when searching diagnostics by upazila", async () => {
    const { db, queries } = databaseFixture([])
    await searchDirectory(db, {
      type: "test",
      q: "Demo",
      upazila: "pirganj",
      limit: 30,
    })

    expect(queries[0]?.query).toContain(
      '"test_prices"."test_id" = "medical_tests"."id"',
    )
    expect(queries[0]?.query).toContain(
      '"healthcare_facilities"."deleted_at" is null',
    )
    expect(queries[0]?.params).toEqual(
      expect.arrayContaining(["pirganj", "PUBLISHED", 30]),
    )
  })

  it("applies verification metadata to both displayed and sorted diagnostic amounts", async () => {
    const { db, queries } = databaseFixture([[0]], [])
    await listTestPricesByTestId(db, id, {})

    expect(queries[1]?.query.match(/case/gi)).toHaveLength(2)
    expect(queries[1]?.query).toContain('"test_prices"."source_id" IS NOT NULL')
    expect(queries[1]?.query).toContain(
      '"test_prices"."last_verified_at" IS NOT NULL',
    )
    expect(queries[1]?.query).toMatch(/order by CASE[\s\S]*ASC NULLS LAST/i)
  })

  it("allows a caller to paginate clinic doctors and validates the limit before DB access", async () => {
    const response = await app.request(
      `/api/v1/clinics/${id}/doctors?limit=101`,
    )
    expect(response.status).toBe(400)
  })

  it("validates hospital doctor pagination before DB access", async () => {
    const response = await app.request("/api/v1/hospital/doctors?limit=101")
    expect(response.status).toBe(400)
  })

  it("keeps create defaults out of partial Admin updates", () => {
    expect(AdminDoctorUpdateSchema.parse({ fullName: "Demo doctor" })).toEqual({
      fullName: "Demo doctor",
    })
    expect(AdminFacilityUpdateSchema.parse({ phonePrimary: "00000" })).toEqual({
      phonePrimary: "00000",
    })
  })

  it("rejects impossible chamber times, dates crossing midnight, and overflowing BDT", () => {
    expect(
      AdminChamberSlotInputSchema.safeParse({
        weekday: "SAT",
        startTimeDhaka: "27:00",
        endTimeDhaka: "20:00",
      }).success,
    ).toBe(false)
    expect(
      AdminChamberSlotInputSchema.safeParse({
        weekday: "SAT",
        startTimeDhaka: "21:00",
        endTimeDhaka: "07:00",
      }).success,
    ).toBe(false)
    expect(
      AdminChamberSlotInputSchema.safeParse({
        weekday: "SAT",
        startTimeDhaka: "09:00",
        endTimeDhaka: "09:00:30",
      }).success,
    ).toBe(true)
    expect(
      AdminTestPriceUpsertSchema.safeParse({
        facilityId: id,
        testId: id,
        sourceId: id,
        priceBdt: "10000000000.00",
      }).success,
    ).toBe(false)
  })

  it("retains the current amount for metadata-only edits and clears stale verification", async () => {
    const timestamp = new Date("2026-01-01T00:00:00Z").toISOString()
    const { db, queries } = databaseFixture(
      [[id, "50.00", "Old method", "unit", id, 1]],
      [
        [
          id,
          id,
          "clinic_diagnostic",
          id,
          "New method",
          "50.00",
          "unit",
          "PENDING",
          id,
          null,
          2,
          timestamp,
        ],
      ],
      [],
    )
    await updateTestPriceWithHistory(db, {
      testPriceId: id,
      sourceId: id,
      expectedVersion: 1,
      method: "New method",
      actorUserId: "test-actor",
    })

    expect(queries[1]?.query).toContain('"last_verified_at"')
    expect(queries[1]?.params).toEqual(
      expect.arrayContaining(["50.00", "New method", "PENDING", null]),
    )
    expect(
      queries.some(({ query }) =>
        query.startsWith('insert into "test_price_history"'),
      ),
    ).toBe(false)
    expect(queries[2]?.query).toContain('insert into "audit_events"')
  })

  it("does not issue update or audit queries for stale diagnostic price versions", async () => {
    const { db, queries } = databaseFixture([
      [id, "50.00", "Method", "unit", id, 4],
    ])
    await expect(
      updateTestPriceWithHistory(db, {
        testPriceId: id,
        expectedVersion: 3,
        newPriceBdt: "60.00",
        sourceId: id,
        actorUserId: "test-actor",
      }),
    ).rejects.toMatchObject({ statusCode: 409 })
    expect(queries).toHaveLength(1)
  })

  it("requires an active matching verification delegation for scoped actors", async () => {
    const { db, queries } = databaseFixture(
      [{ allowed: false }],
      [{ allowed: true }],
    )
    const scope = { upazilaId: id, category: "clinic" }
    const actor = { id: "test-actor", role: "VERIFIER" } as const

    await expect(assertDirectoryScope(db, actor, scope)).rejects.toMatchObject({
      statusCode: 403,
    })
    await expect(
      assertDirectoryScope(db, actor, scope),
    ).resolves.toBeUndefined()
    expect(queries[0]?.query).toContain(
      '"role_delegations"."revoked_at" is null',
    )
    expect(queries[0]?.query).toContain('"role_delegations"."expires_at"')
    expect(queries[0]?.params).toEqual(
      expect.arrayContaining(["VERIFIER", id, "clinic"]),
    )
  })
})
