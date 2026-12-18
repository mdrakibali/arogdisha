import { describe, expect, it } from "vitest"

import { app } from "../src/app"

describe("@arogdisha/api Phase 07 directory completion", () => {
  it("exposes all Phase 07 routes in OpenAPI 3.1.0 and omits deferred medicine routes", async () => {
    const res = await app.request("/openapi.json")
    expect(res.status).toBe(200)

    const spec = (await res.json()) as { paths?: Record<string, unknown> }
    const paths = Object.keys(spec.paths ?? {})

    const expectedPaths = [
      "/api/v1/home",
      "/api/v1/blood-banks",
      "/api/v1/blood-banks/{slug}",
      "/api/v1/blood-banks/{id}/services",
      "/api/v1/blood-banks/{id}/fees",
      "/api/v1/pharmacies",
      "/api/v1/pharmacies/{slug}",
      "/api/v1/pharmacies/{id}/services",
      "/api/v1/ambulances",
      "/api/v1/ambulances/{slug}",
      "/api/v1/ambulances/{id}/fares",
      "/api/v1/emergency/contacts",
    ]

    for (const expected of expectedPaths) {
      expect(paths).toContain(expected)
    }

    expect(paths.some((p) => p.includes("/medicines"))).toBe(false)
  })

  it("rejects invalid upazila, UUID, slug, sort, and search type with Bangla 400", async () => {
    const cases = [
      "/api/v1/blood-banks?upazila=dhaka",
      "/api/v1/blood-banks/not-a-uuid/fees",
      "/api/v1/blood-banks/INVALID_SLUG!",
      "/api/v1/pharmacies?upazila=bogura",
      "/api/v1/pharmacies/not-a-uuid/services",
      "/api/v1/ambulances?sort=hacked_column",
      "/api/v1/ambulances/not-a-uuid/fares",
      "/api/v1/emergency/contacts?upazila=sylhet",
      "/api/v1/search?q=test&type=medicines",
    ]

    for (const url of cases) {
      const res = await app.request(url)
      expect(res.status, `Expected 400 for ${url}`).toBe(400)
      const body = (await res.json()) as {
        error: { code: string; message: string }
      }
      expect(body.error.code).toBe("VALIDATION_ERROR")
      expect(body.error.message.length).toBeGreaterThan(0)
    }
  })

  it("rejects unauthenticated mutation attempts on public Phase 07 routes", async () => {
    const res = await app.request("/api/v1/blood-banks", { method: "POST" })
    expect(res.status).toBe(404)
  })
})
