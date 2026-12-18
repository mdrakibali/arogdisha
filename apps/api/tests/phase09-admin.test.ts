import { AdminTestPriceUpsertSchema } from "@arogdisha/contracts"
import { describe, expect, it } from "vitest"

import { app } from "../src/app"

describe("@arogdisha/api Phase 09 Admin CRUD, moderation, verification & audit", () => {
  it("exposes all Phase 09 Admin routes in OpenAPI 3.1.0 and excludes complaints/medicines", async () => {
    const res = await app.request("/openapi.json")
    expect(res.status).toBe(200)

    const spec = (await res.json()) as { paths?: Record<string, unknown> }
    const paths = Object.keys(spec.paths ?? {})

    const expectedPaths = [
      "/api/v1/admin/dashboard",
      "/api/v1/admin/audit-events",
      "/api/v1/admin/users",
      "/api/v1/admin/users/{id}",
      "/api/v1/admin/users/{id}/status",
      "/api/v1/admin/users/{id}/role",
      "/api/v1/admin/role-delegations",
      "/api/v1/admin/role-delegations/{id}",
      "/api/v1/admin/files/upload",
      "/api/v1/admin/files/{id}",
      "/api/v1/admin/doctors",
      "/api/v1/admin/doctors/{id}",
      "/api/v1/admin/specialties",
      "/api/v1/admin/chambers",
      "/api/v1/admin/facilities",
      "/api/v1/admin/facilities/{id}",
      "/api/v1/admin/ambulances",
      "/api/v1/admin/emergency",
      "/api/v1/admin/tests",
      "/api/v1/admin/test-prices",
      "/api/v1/admin/test-prices/{id}",
      "/api/v1/admin/test-prices/{id}/history",
      "/api/v1/admin/sources",
      "/api/v1/admin/verification",
      "/api/v1/admin/reviews",
      "/api/v1/admin/reviews/{id}",
      "/api/v1/admin/reviews/{id}/approve",
      "/api/v1/admin/reviews/{id}/reject",
      "/api/v1/admin/contributions",
      "/api/v1/admin/contributions/{id}",
      "/api/v1/admin/contributions/{id}/approve",
      "/api/v1/admin/contributions/{id}/reject",
      "/api/v1/admin/contributions/{id}/request-revision",
    ]

    for (const expected of expectedPaths) {
      expect(paths).toContain(expected)
    }

    expect(paths.some((p) => p.includes("complaint"))).toBe(false)
    expect(paths.some((p) => p.includes("medicines"))).toBe(false)
  })

  it("rejects unauthenticated requests to all Admin routes with 401", async () => {
    const sampleId = "00000000-0000-4000-8000-000000000001"
    const endpoints: Array<[string, string]> = [
      ["GET", "/api/v1/admin/dashboard"],
      ["GET", "/api/v1/admin/audit-events"],
      ["GET", "/api/v1/admin/users"],
      ["PATCH", `/api/v1/admin/users/${sampleId}/status`],
      ["PATCH", `/api/v1/admin/users/${sampleId}/role`],
      ["GET", "/api/v1/admin/role-delegations"],
      ["POST", "/api/v1/admin/doctors"],
      ["POST", "/api/v1/admin/facilities"],
      ["POST", "/api/v1/admin/test-prices"],
      ["POST", "/api/v1/admin/verification"],
      ["GET", `/api/v1/admin/reviews/${sampleId}`],
      ["GET", `/api/v1/admin/contributions/${sampleId}`],
      ["POST", `/api/v1/admin/reviews/${sampleId}/approve`],
      ["POST", `/api/v1/admin/contributions/${sampleId}/approve`],
      ["POST", `/api/v1/admin/contributions/${sampleId}/request-revision`],
      ["POST", "/api/v1/admin/files/upload"],
    ]

    for (const [method, url] of endpoints) {
      const res = await app.request(url, { method })
      expect(res.status, `Expected 401 for ${method} ${url}`).toBe(401)
    }
  })

  it("rejects negative test prices in AdminTestPriceUpsertSchema", () => {
    const result = AdminTestPriceUpsertSchema.safeParse({
      facilityId: "00000000-0000-4000-8000-000000000001",
      testId: "00000000-0000-4000-8000-000000000002",
      priceBdt: "-50.00",
      sourceId: "00000000-0000-4000-8000-000000000003",
    })
    expect(result.success).toBe(false)
  })
})
