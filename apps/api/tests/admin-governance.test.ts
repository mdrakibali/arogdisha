import { AdminRoleDelegationInputSchema } from "@arogdisha/contracts"
import { sql } from "drizzle-orm"
import { drizzle } from "drizzle-orm/node-postgres"
import { PgDialect } from "drizzle-orm/pg-core"
import { describe, expect, it, vi } from "vitest"

import { app } from "../src/app"
import { createDatabaseConnection } from "../src/db"
import * as schema from "../src/db/schema"
import { resolveBetterAuthSession } from "../src/lib/auth/authenticated-session"
import { delegatedScopeFilter } from "../src/middleware/authorization"
import {
  updateAdminUserRole,
  updateAdminUserStatus,
} from "../src/modules/admin/users/admin-users.service"
import type { AuthUser } from "../src/types/env"
import { databaseFixture } from "./helpers/pg-fixture"

vi.mock("../src/db", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../src/db")>()),
  createDatabaseConnection: vi.fn(),
}))
vi.mock("../src/lib/auth/authenticated-session", async (importOriginal) => ({
  ...(await importOriginal<
    typeof import("../src/lib/auth/authenticated-session")
  >()),
  resolveBetterAuthSession: vi.fn(),
}))

const date = new Date("2026-12-18T00:00:00Z")
const targetId = "fixture-user"
const actorUserId = "fixture-admin"
const reason = "Synthetic governance test"

function userRow(role: AuthUser["role"], status: AuthUser["status"]) {
  return [
    targetId,
    "Test user",
    "fixture@example.test",
    true,
    null,
    role,
    status,
    date,
    date,
  ]
}

function configureSession(
  role: AuthUser["role"],
  status: AuthUser["status"] = "ACTIVE",
) {
  const { db } = databaseFixture([userRow("USER", "ACTIVE")])
  const close = vi.fn().mockResolvedValue(undefined)
  vi.mocked(createDatabaseConnection).mockResolvedValueOnce({ db, close })
  vi.mocked(resolveBetterAuthSession).mockResolvedValueOnce({
    user: {
      id: actorUserId,
      name: "Fixture actor",
      email: "actor@example.test",
      emailVerified: true,
      role,
      status,
      createdAt: date,
      updatedAt: date,
    },
    session: { id: "fixture-session", userId: actorUserId, expiresAt: date },
  })
  return close
}

describe("mounted admin authentication and governance", () => {
  it("passes an authenticated admin through the mounted router and returns its allowlisted DTO", async () => {
    const close = configureSession("ADMIN")
    const response = await app.request(
      `/api/v1/admin/users/${targetId}`,
      { headers: { Cookie: "better-auth.session_token=synthetic" } },
      { APP_ENV: "test" },
    )

    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({
      data: {
        id: targetId,
        email: "fixture@example.test",
        role: "USER",
      },
    })
    expect(close).toHaveBeenCalledOnce()
  })

  it.each([
    ["USER", "ACTIVE", "/api/v1/admin/users"],
    ["MODERATOR", "ACTIVE", "/api/v1/admin/audit-events"],
    ["ADMIN", "SUSPENDED", "/api/v1/admin/users"],
  ] as const)("denies %s with status %s on %s", async (role, status, path) => {
    const close = configureSession(role, status)
    const response = await app.request(
      path,
      { headers: { Cookie: "better-auth.session_token=synthetic" } },
      { APP_ENV: "test" },
    )

    expect(response.status).toBe(403)
    expect(close).toHaveBeenCalledOnce()
  })

  it("refuses self-role changes and rechecks current admin status within the governance lock", async () => {
    const { db, queries } = databaseFixture([], [], [])
    await expect(
      updateAdminUserRole(db, {
        targetUserId: actorUserId,
        actorUserId,
        role: "ADMIN",
        reason,
      }),
    ).rejects.toMatchObject({ statusCode: 403 })
    expect(queries).toHaveLength(0)

    await expect(
      updateAdminUserRole(db, {
        targetUserId: targetId,
        actorUserId,
        role: "ADMIN",
        reason,
      }),
    ).rejects.toMatchObject({ statusCode: 403 })
    expect(queries[1]?.query).toContain("pg_advisory_xact_lock")
    expect(queries[2]?.params).toEqual([actorUserId, "ADMIN", "ACTIVE", 1])
    expect(queries.at(-1)?.query).toBe("rollback")
  })

  it("blocks a last-admin demotion before any write", async () => {
    const { db, queries } = databaseFixture(
      [],
      [],
      [[actorUserId]],
      [userRow("ADMIN", "ACTIVE")],
      [[1]],
    )
    await expect(
      updateAdminUserRole(db, {
        targetUserId: targetId,
        actorUserId,
        role: "USER",
        reason,
      }),
    ).rejects.toMatchObject({ statusCode: 409 })
    expect(queries.some(({ query }) => query.startsWith("update"))).toBe(false)
    expect(queries.at(-1)?.query).toBe("rollback")
  })

  it("updates suspension, revocation and audit within one transaction, rolling back on audit failure", async () => {
    const { db, queries } = databaseFixture(
      [],
      [],
      [[actorUserId]],
      [userRow("USER", "ACTIVE")],
      [userRow("USER", "SUSPENDED")],
      [],
      new Error("Synthetic audit failure"),
    )
    await expect(
      updateAdminUserStatus(db, {
        targetUserId: targetId,
        actorUserId,
        status: "SUSPENDED",
        reason,
      }),
    ).rejects.toThrow()

    expect(queries[0]?.query).toBe("begin")
    expect(queries[4]?.query).toMatch(/^update "users" set "status"/)
    expect(queries[5]?.query).toMatch(/^delete from "sessions"/)
    expect(queries[6]?.query).toMatch(/^insert into "audit_events"/)
    expect(queries[6]?.params).toContain(
      JSON.stringify({
        previous: "ACTIVE",
        current: "SUSPENDED",
        reason,
      }),
    )
    expect(queries.at(-1)?.query).toBe("rollback")
  })
})

describe("delegated authorization scope", () => {
  const dialect = new PgDialect()
  const db = drizzle.mock({ schema })

  it("requires active, unrevoked and unexpired role-matched delegations in both dimensions", () => {
    const predicate = delegatedScopeFilter(db, targetId, "MODERATOR", {
      upazilaId: sql`"resource"."upazila_id"`,
      category: sql`"resource"."category"`,
    })
    const statement = dialect.sqlToQuery(predicate)
    expect(statement.sql).toContain('"role_delegations"."revoked_at" is null')
    expect(statement.sql).toContain('"role_delegations"."expires_at" >')
    expect(statement.sql).toContain(
      '"role_delegations"."upazila_id" = "resource"."upazila_id"',
    )
    expect(statement.sql).toContain(
      '"role_delegations"."category_scope" = "resource"."category"',
    )
    expect(statement.params).toEqual(
      expect.arrayContaining([targetId, "MODERATOR", true]),
    )
  })

  it("accepts only unrestricted dimensions for absent resource scope and requires scoped moderator grants", () => {
    const statement = dialect.sqlToQuery(
      delegatedScopeFilter(db, targetId, "VERIFIER", {}),
    )
    expect(statement.sql).toContain(
      'and "role_delegations"."upazila_id" is null',
    )
    expect(statement.sql).toContain(
      'and "role_delegations"."category_scope" is null',
    )
    expect(
      AdminRoleDelegationInputSchema.safeParse({
        userId: targetId,
        delegatedRole: "MODERATOR",
      }).success,
    ).toBe(false)
    expect(
      AdminRoleDelegationInputSchema.safeParse({
        userId: targetId,
        delegatedRole: "MODERATOR",
        category: "doctor",
      }).success,
    ).toBe(true)
  })
})
