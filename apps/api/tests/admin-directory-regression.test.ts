import { describe, expect, it } from "vitest"

import { resolveFacilityLocation } from "../src/modules/admin/directory/facility-location.service"
import {
  getAdminTestPrice,
  listAdminTestPrices,
} from "../src/modules/admin/directory/admin-test-prices.repository"
import { upsertAdminTestPrice } from "../src/modules/admin/directory/admin-tests.service"
import { databaseFixture } from "./helpers/pg-fixture"

const id = "12345678-1234-4abc-abcd-123456789abc"
const newId = "22345678-1234-4abc-abcd-123456789abc"

describe("admin directory regression", () => {
  it("writes a replacement location when editing facility geography, preserving shared locations", async () => {
    const now = "2026-01-01T00:00:00.000Z"
    const { db, queries } = databaseFixture(
      [[id, id, "Previous address", "25.000000", "88.000000", null, now, now]],
      [[newId]],
    )
    await expect(
      resolveFacilityLocation(db, { upazilaId: id, locationId: id }, newId, {
        address: "New address",
      }),
    ).resolves.toBe(newId)

    expect(queries[1]?.query).toContain('insert into "locations"')
    expect(queries[1]?.params).toEqual(
      expect.arrayContaining([newId, "New address", null]),
    )
    expect(queries[1]?.params).not.toContain("25.000000")
    expect(queries[1]?.params).not.toContain("88.000000")
    expect(queries).toHaveLength(2)
  })

  it("scopes Admin price list queries and returns the version that clients use for mutations", async () => {
    const now = "2026-01-01T00:00:00.000Z"
    const { db, queries } = databaseFixture(
      [
        [
          id,
          id,
          newId,
          null,
          "per test",
          "20.00",
          id,
          4,
          "VERIFIED",
          now,
          now,
          "Demo facility",
          "Demo test",
          "pirganj",
          null,
        ],
      ],
      [{ count: "1" }],
    )
    const result = await listAdminTestPrices(
      db,
      { id: "test-actor", role: "VERIFIER" },
      {
        page: 1,
        limit: 10,
        upazila: "pirganj",
      },
    )
    expect(result.items[0]).toMatchObject({
      id,
      version: 4,
      verificationStatus: "VERIFIED",
      archivedAt: null,
    })
    expect(result.meta.total).toBe(1)
    for (const entry of queries) {
      expect(entry.query).toContain(
        '"role_delegations"."upazila_id" = "healthcare_facilities"."upazila_id"',
      )
      expect(entry.query).toContain(
        '"healthcare_facilities"."deleted_at" is null',
      )
      expect(entry.params).toContain("pirganj")
    }
  })

  it("conceals prices outside a verifier's scope on a detail request", async () => {
    const { db, queries } = databaseFixture([])
    await expect(
      getAdminTestPrice(db, { id: "test-actor", role: "VERIFIER" }, id),
    ).rejects.toMatchObject({ statusCode: 404 })
    expect(queries[0]?.query).toContain(
      '"role_delegations"."category_scope" = CASE',
    )
  })

  it("requires an observed version before updating an existing diagnostic price", async () => {
    const { db, queries } = databaseFixture(
      [],
      [["clinic_diagnostic", id]],
      [[newId]],
      [[id]],
      [[id, 1, null]],
    )

    await expect(
      upsertAdminTestPrice(
        db,
        { id: "test-actor", role: "ADMIN" },
        {
          facilityId: id,
          testId: newId,
          priceBdt: "20.00",
          sourceId: id,
        },
      ),
    ).rejects.toMatchObject({ statusCode: 409 })

    expect(queries.map(({ query }) => query)).toEqual([
      "begin",
      expect.stringContaining('select "facility_type", "upazila_id"'),
      expect.stringContaining('from "medical_tests"'),
      expect.stringContaining('from "information_sources"'),
      expect.stringContaining('from "test_prices"'),
      "rollback",
    ])
  })

  it("rolls back diagnostic price creation if its audit write fails", async () => {
    const now = "2026-01-01T00:00:00.000Z"
    const { db, queries } = databaseFixture(
      [],
      [["clinic_diagnostic", id]],
      [[newId]],
      [[id]],
      [],
      [
        [
          id,
          id,
          "clinic_diagnostic",
          newId,
          null,
          "20.00",
          null,
          "PENDING",
          id,
          null,
          1,
          now,
          null,
        ],
      ],
      new Error("test audit failure"),
    )
    await expect(
      upsertAdminTestPrice(
        db,
        { id: "test-actor", role: "ADMIN" },
        {
          facilityId: id,
          testId: newId,
          priceBdt: "20.00",
          sourceId: id,
        },
      ),
    ).rejects.toThrow(/audit_events/)

    expect(queries.map(({ query }) => query)).toEqual([
      "begin",
      expect.stringContaining('select "facility_type", "upazila_id"'),
      expect.stringContaining('from "medical_tests"'),
      expect.stringContaining('from "information_sources"'),
      expect.stringContaining('from "test_prices"'),
      expect.stringContaining('insert into "test_prices"'),
      expect.stringContaining('insert into "audit_events"'),
      "rollback",
    ])
  })
})
