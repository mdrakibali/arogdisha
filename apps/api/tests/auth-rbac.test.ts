import { UpdateMeSchema } from "@arogdisha/contracts"
import { Hono } from "hono"
import { describe, expect, it } from "vitest"

import { app } from "../src/app"
import {
  isSafeInternalRedirect,
  resolveTrustedOrigins,
} from "../src/lib/auth/auth.config"
import {
  hasPermission,
  requirePermission,
  assertAdmin,
  requireRole,
} from "../src/middleware/authorization"
import { errorHandler } from "../src/middleware/errorHandler.middleware"
import { assertResourceOwnership } from "../src/middleware/ownership"
import { toMeUserDto } from "../src/modules/users/users.service"
import type { AppContext, AuthUser } from "../src/types/env"

function makeUser(overrides: Partial<AuthUser> = {}): AuthUser {
  return {
    id: "user_1",
    name: "মো. করিম",
    email: "karim@example.com",
    emailVerified: true,
    image: null,
    role: "USER",
    status: "ACTIVE",
    createdAt: new Date("2026-12-18T00:00:00.000Z"),
    updatedAt: new Date("2026-12-18T00:00:00.000Z"),
    ...overrides,
  }
}

describe("@arogdisha/api Phase 05 Auth, RBAC & Ownership", () => {
  it("rejects unauthenticated requests to /api/v1/me with 401", async () => {
    const getRes = await app.request("/api/v1/me")
    expect(getRes.status).toBe(401)

    const patchRes = await app.request("/api/v1/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "নতুন নাম" }),
    })
    expect(patchRes.status).toBe(401)

    const delRes = await app.request("/api/v1/me", { method: "DELETE" })
    expect(delRes.status).toBe(401)
  })

  it("enforces role and permission guards and blocks suspended accounts", async () => {
    const testApp = new Hono<AppContext>()
    testApp.onError(errorHandler)

    testApp.use("*", async (c, next) => {
      const roleHeader = c.req.header("x-test-role") as AuthUser["role"]
      const statusHeader =
        (c.req.header("x-test-status") as AuthUser["status"]) ?? "ACTIVE"
      if (roleHeader) {
        c.set("user", makeUser({ role: roleHeader, status: statusHeader }))
      }
      await next()
    })

    testApp.get("/admin-only", requireRole("ADMIN"), (c) =>
      c.json({ ok: true }),
    )
    testApp.get("/mod-only", requirePermission("moderation:review"), (c) =>
      c.json({ ok: true }),
    )

    expect((await testApp.request("/admin-only")).status).toBe(401)
    expect(
      (
        await testApp.request("/admin-only", {
          headers: { "x-test-role": "USER" },
        })
      ).status,
    ).toBe(403)
    expect(
      (
        await testApp.request("/admin-only", {
          headers: { "x-test-role": "ADMIN", "x-test-status": "SUSPENDED" },
        })
      ).status,
    ).toBe(403)
    expect(
      (
        await testApp.request("/admin-only", {
          headers: { "x-test-role": "ADMIN" },
        })
      ).status,
    ).toBe(200)

    expect(
      (
        await testApp.request("/mod-only", {
          headers: { "x-test-role": "USER" },
        })
      ).status,
    ).toBe(403)
    expect(
      (
        await testApp.request("/mod-only", {
          headers: { "x-test-role": "ADMIN" },
        })
      ).status,
    ).toBe(200)

    expect(hasPermission("ADMIN", "verification:execute")).toBe(true)
    expect(hasPermission("USER", "verification:execute")).toBe(false)
    expect(() => assertAdmin(makeUser({ role: "USER" }))).toThrow()
    expect(() => assertAdmin(makeUser({ role: "ADMIN" }))).not.toThrow()
  })

  it("enforces resource ownership and prevents BOLA/IDOR", () => {
    expect(() =>
      assertResourceOwnership({
        ownerUserId: "user_1",
        actorUserId: "user_1",
        actorRole: "USER",
      }),
    ).not.toThrow()

    expect(() =>
      assertResourceOwnership({
        ownerUserId: "user_1",
        actorUserId: "user_2",
        actorRole: "USER",
      }),
    ).toThrow()

    expect(() =>
      assertResourceOwnership({
        ownerUserId: "user_1",
        actorUserId: "mod_1",
        actorRole: "ADMIN",
        allowElevatedRoles: ["ADMIN"],
      }),
    ).not.toThrow()
  })

  it("returns safe MeUserDto and rejects mass-assignment on UpdateMeSchema", () => {
    const dto = toMeUserDto(makeUser({ role: "ADMIN" }))
    expect(dto.permissions).toContain("verification:execute")
    expect("token" in dto).toBe(false)

    expect(UpdateMeSchema.safeParse({ name: "নতুন নাম" }).success).toBe(true)
    expect(
      UpdateMeSchema.safeParse({ name: "হ্যাকার", role: "ADMIN" }).success,
    ).toBe(false)
    expect(
      UpdateMeSchema.safeParse({ name: "হ্যাকার", status: "ACTIVE" }).success,
    ).toBe(false)
  })

  it("validates trusted origins and rejects open redirects", () => {
    const origins = resolveTrustedOrigins({
      APP_ENV: "production",
      WEB_APP_URL: "https://arogdisha.org",
      ADMIN_APP_URL: "https://admin.arogdisha.org",
    })
    expect(origins).toContain("https://arogdisha.org")
    expect(origins).not.toContain("http://localhost:3000")

    expect(isSafeInternalRedirect("/account")).toBe("/account")
    expect(isSafeInternalRedirect("//evil.com")).toBe("/")
    expect(isSafeInternalRedirect("https://evil.com")).toBe("/")
  })

  it("includes /api/v1/me endpoints in OpenAPI 3.1.0 specification", async () => {
    const res = await app.request("/openapi.json")
    const spec = (await res.json()) as { paths: Record<string, unknown> }
    expect(spec.paths["/api/v1/me"]).toBeDefined()
  })
})
