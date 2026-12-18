import type { UserRole } from "@arogdisha/contracts"

import type { AuthUser } from "../../src/types/env"
import { databaseFixture } from "./pg-fixture"

export const sampleId = "00000000-0000-4000-8000-000000000001"
export const otherId = "00000000-0000-4000-8000-000000000002"
export const thirdId = "00000000-0000-4000-8000-000000000003"
export const actorId = "fixture-actor"
export const at = new Date("2026-12-18T00:00:00.000Z")
export const bearer = { Authorization: "Bearer synthetic-token" }
export const jsonHeaders = { ...bearer, "Content-Type": "application/json" }
export const testEnv = { APP_ENV: "test" }

type Responses = Parameters<typeof databaseFixture>

export function authSession(
  role: UserRole,
  status: AuthUser["status"] = "ACTIVE",
) {
  return {
    user: {
      id: actorId,
      name: "Fixture actor",
      email: "actor@example.test",
      emailVerified: true,
      role,
      status,
      createdAt: at,
      updatedAt: at,
    },
    session: { id: "fixture-session", userId: actorId, expiresAt: at },
  }
}

/** Database fixture whose `queries` log can be asserted by the caller. */
export function fixtureFor(...responses: Responses) {
  return databaseFixture(...responses)
}

export function sqlOf(queries: { query: string }[]) {
  return queries.map(({ query }) => query)
}

export function auditInserts(queries: { query: string; params: unknown[] }[]) {
  return queries.filter(({ query }) =>
    query.includes('insert into "audit_events"'),
  )
}

/** Asserts that no property anywhere in the value is named `deletedBy`/`isSample`. */
export function expectNoInternalFields(value: unknown) {
  const text = JSON.stringify(value)
  for (const key of ["deletedBy", "deletedAt", "isSample"]) {
    if (text.includes(`"${key}"`)) {
      throw new Error(`Response leaked internal field ${key}`)
    }
  }
}
