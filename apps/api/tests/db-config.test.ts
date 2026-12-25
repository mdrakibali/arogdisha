import { describe, expect, it } from "vitest"

import { resolveConnectionString, schema } from "../src/db"
import { isPooledNeonHost, withPublicSearchPath } from "../src/db/client"
import {
  isAllowedSeedHost,
  isNeonHost,
  resolveSeedDatabaseUrl,
} from "../src/db/seed"

describe("@arogdisha/api database connection and schema", () => {
  it("requires HYPERDRIVE in production and never falls back to DATABASE_URL", () => {
    expect(() =>
      resolveConnectionString({
        APP_ENV: "production",
        DATABASE_URL: "postgres://local:dev@127.0.0.1:5432/dev",
      }),
    ).toThrow(/HYPERDRIVE/)

    const prodUrl = resolveConnectionString({
      APP_ENV: "production",
      HYPERDRIVE: {
        connectionString: "postgres://hyperdrive-proxy/arogdisha",
      } as Hyperdrive,
      DATABASE_URL: "postgres://local:dev@127.0.0.1:5432/dev",
    })
    expect(prodUrl).toContain("postgres://hyperdrive-proxy/arogdisha")
    expect(prodUrl).toContain("search_path")
  })

  it("uses DATABASE_URL in development", () => {
    const devUrl = resolveConnectionString({
      APP_ENV: "development",
      DATABASE_URL: "postgres://local:dev@127.0.0.1:5432/arogdisha_dev",
    })
    expect(devUrl).toContain(
      "postgres://local:dev@127.0.0.1:5432/arogdisha_dev",
    )
    expect(devUrl).toContain("search_path")
  })

  it("skips the startup search_path option on Neon pooled hosts only", () => {
    const pooled =
      "postgresql://u:p@ep-a-b-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
    expect(
      isPooledNeonHost("ep-a-b-pooler.c-5.ap-southeast-1.aws.neon.tech"),
    ).toBe(true)
    expect(isPooledNeonHost("ep-a-b.ap-southeast-1.aws.neon.tech")).toBe(false)
    expect(withPublicSearchPath(pooled)).toBe(pooled)
    const direct = withPublicSearchPath(
      "postgresql://u:p@ep-a-b.ap-southeast-1.aws.neon.tech/neondb?sslmode=require",
    )
    expect(direct).toContain("search_path")
    expect(direct).toContain("sslmode=require")
  })

  it("exports all 31 MVP tables", () => {
    const tables = [
      schema.users,
      schema.sessions,
      schema.accounts,
      schema.verifications,
      schema.roleDelegations,
      schema.upazilas,
      schema.locations,
      schema.informationSources,
      schema.healthcareFacilities,
      schema.hospitalDepartments,
      schema.hospitalFees,
      schema.hospitalVisitorSteps,
      schema.facilityServices,
      schema.bloodBankServices,
      schema.ambulanceServices,
      schema.specialties,
      schema.doctors,
      schema.doctorSpecialties,
      schema.doctorChambers,
      schema.doctorChamberSlots,
      schema.doctorChamberExceptions,
      schema.medicalTests,
      schema.testPrices,
      schema.testPriceHistory,
      schema.contributions,
      schema.stagedRevisions,
      schema.contributionVotes,
      schema.reviews,
      schema.moderationDecisions,
      schema.auditEvents,
      schema.emergencyContacts,
      schema.files,
    ]
    expect(tables).toHaveLength(32)
    for (const table of tables) {
      expect(table).toBeDefined()
    }
  })

  it("allows loopback, Unix-socket, and Neon hosts for development seeding", () => {
    expect(isNeonHost("ep-a-b.ap-southeast-1.aws.neon.tech")).toBe(true)
    expect(isNeonHost("ep-a-b-pooler.c-5.ap-southeast-1.aws.neon.tech")).toBe(
      true,
    )
    expect(isNeonHost("evil-neon.tech.example.com")).toBe(false)

    expect(isAllowedSeedHost("127.0.0.1")).toBe(true)
    expect(isAllowedSeedHost("localhost")).toBe(true)
    expect(isAllowedSeedHost("/var/run/postgresql")).toBe(true)
    expect(isAllowedSeedHost("ep-a-b.ap-southeast-1.aws.neon.tech")).toBe(true)
    expect(isAllowedSeedHost("prod-db.internal")).toBe(false)
    expect(isAllowedSeedHost("prod-db.internal", true)).toBe(true)
  })

  it("resolves seed database URL from DATABASE_URL or Hyperdrive local var", () => {
    expect(() => resolveSeedDatabaseUrl({})).toThrow(/DATABASE_URL/)

    const fromHyperdrive = resolveSeedDatabaseUrl({
      CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE:
        "postgresql://u:p@ep-a-b.ap-southeast-1.aws.neon.tech/neondb?sslmode=require",
    })
    expect(fromHyperdrive).toContain("search_path")

    const pooled =
      "postgresql://u:p@ep-a-b-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"
    expect(resolveSeedDatabaseUrl({ DATABASE_URL: pooled })).toBe(pooled)
  })
})
