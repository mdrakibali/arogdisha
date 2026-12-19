import { describe, expect, it } from "vitest"

import { isDeployedAuth } from "../src/lib/auth/auth.config"
import {
  listPublishedDoctorChambers,
  listPublishedDoctors,
} from "../src/modules/doctors/doctors.service"
import { listMyActiveDelegations } from "../src/modules/users/users.service"
import { ApiError } from "../src/utils/apiError"
import { toAdminRecord } from "../src/modules/admin/directory/admin-response"
import { databaseFixture } from "./helpers/pg-fixture"

describe("pre-integration hardening", () => {
  describe("public doctor chambers", () => {
    it("returns 404 and never queries chambers for an unpublished or archived doctor", async () => {
      const { db, queries } = databaseFixture([])
      const error: unknown = await listPublishedDoctorChambers(
        db,
        "11111111-1111-4111-8111-111111111111",
      ).catch((caught: unknown) => caught)
      expect(error).toBeInstanceOf(ApiError)
      expect(error).toMatchObject({ statusCode: 404 })
      expect(queries).toHaveLength(1)
      expect(queries[0].query).toContain('"doctors"')
      expect(queries[0].query).toContain('"publication_status" = $')
      expect(queries[0].query).toContain('"deleted_at" is null')
      expect(queries[0].query).not.toContain("doctor_chambers")
    })

    it("lists chambers only after the doctor is confirmed published", async () => {
      const { db, queries } = databaseFixture([["doctor-id"]], [])
      await expect(
        listPublishedDoctorChambers(db, "11111111-1111-4111-8111-111111111111"),
      ).resolves.toEqual([])
      expect(queries).toHaveLength(2)
      expect(queries[0].query).toContain('"doctors"')
      expect(queries[1].query).toContain("doctor_chambers")
    })
  })

  describe("auth environment detection", () => {
    it("treats only unset, development and test as local", () => {
      expect(isDeployedAuth(undefined)).toBe(false)
      expect(isDeployedAuth({})).toBe(false)
      expect(isDeployedAuth({ APP_ENV: "development" })).toBe(false)
      expect(isDeployedAuth({ APP_ENV: "test" })).toBe(false)
    })

    it("fails closed for production, staging and any unexpected value", () => {
      for (const appEnv of ["production", "staging", "prod", "preview", ""]) {
        expect(isDeployedAuth({ APP_ENV: appEnv }), appEnv).toBe(true)
      }
    })
  })

  describe("current user delegations", () => {
    it("maps active delegations without exposing internal identifiers", async () => {
      const expiresAt = new Date("2027-01-01T00:00:00.000Z")
      const { db, queries } = databaseFixture([
        ["MODERATOR", "sadar", "doctor", expiresAt],
        ["VERIFIER", null, null, null],
      ])
      const delegations = await listMyActiveDelegations(db, "user-1")
      expect(delegations).toEqual([
        {
          delegatedRole: "MODERATOR",
          upazilaSlug: "sadar",
          category: "doctor",
          expiresAt: expiresAt.toISOString(),
        },
        {
          delegatedRole: "VERIFIER",
          upazilaSlug: null,
          category: null,
          expiresAt: null,
        },
      ])
      expect(queries[0].params).toContain("user-1")
      expect(queries[0].query).toContain('"revoked_at" is null')
      expect(queries[0].query).toContain('"is_active" = $')
    })
  })

  describe("public search wildcard handling", () => {
    it("matches % and _ literally in the doctor directory query", async () => {
      const { db, queries } = databaseFixture([[0]], [])
      await listPublishedDoctors(db, { q: "50%_off" })
      const bound = queries.flatMap((entry) => entry.params)
      expect(bound).toContain("%50\\%\\_off%")
      expect(bound).not.toContain("%50%_off%")
    })
  })

  describe("admin mutation responses", () => {
    it("strips internal columns from stored rows", () => {
      const row = {
        id: "id-1",
        name: "Demo",
        deletedAt: null,
        deletedBy: "user-9",
        isSample: true,
        locationId: "loc-1",
        version: 3,
      }
      const record = toAdminRecord(row)
      expect(record).toEqual({ id: "id-1", name: "Demo", version: 3 })
      expect(toAdminRecord(undefined)).toBeUndefined()
      expect(row.deletedBy).toBe("user-9")
    })
  })
})
