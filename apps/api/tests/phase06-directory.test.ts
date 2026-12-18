import { describe, expect, it } from "vitest"

import { app } from "../src/app"
import type { Database } from "../src/db/client"
import { isRecordStale } from "../src/modules/facilities/facilities.service"
import { updateTestPriceWithHistory } from "../src/modules/tests/price-history.service"

describe("@arogdisha/api Phase 06 healthcare directory", () => {
  it("exposes all Phase 06 directory routes in OpenAPI 3.1.0", async () => {
    const res = await app.request("/openapi.json")
    expect(res.status).toBe(200)

    const spec = (await res.json()) as { paths?: Record<string, unknown> }
    const paths = Object.keys(spec.paths ?? {})

    const expectedPaths = [
      "/api/v1/upazilas",
      "/api/v1/specialties",
      "/api/v1/hospital",
      "/api/v1/hospital/departments",
      "/api/v1/hospital/services",
      "/api/v1/hospital/fees",
      "/api/v1/hospital/doctors",
      "/api/v1/hospital/contacts",
      "/api/v1/doctors",
      "/api/v1/doctors/{slug}",
      "/api/v1/doctors/{id}/chambers",
      "/api/v1/clinics",
      "/api/v1/clinics/{slug}",
      "/api/v1/clinics/{id}/doctors",
      "/api/v1/clinics/{id}/chambers",
      "/api/v1/clinics/{id}/services",
      "/api/v1/clinics/{id}/tests",
      "/api/v1/tests",
      "/api/v1/tests/{slug}",
      "/api/v1/tests/{id}/prices",
      "/api/v1/tests/{id}/facilities",
      "/api/v1/search",
    ]

    for (const expected of expectedPaths) {
      expect(paths).toContain(expected)
    }
  })

  it("rejects invalid sort, UUID, slug, upazila, and empty search with 400", async () => {
    const cases = [
      "/api/v1/doctors?sort=invalid_col",
      "/api/v1/doctors/not-a-uuid/chambers",
      "/api/v1/doctors/INVALID_SLUG!",
      "/api/v1/clinics?upazila=dhaka",
      "/api/v1/tests?sort=hacked",
      "/api/v1/search?q=",
    ]

    for (const url of cases) {
      const res = await app.request(url)
      expect(res.status, `Expected 400 for ${url}`).toBe(400)
      const body = (await res.json()) as {
        success: boolean
        error: { code: string; message: string }
      }
      expect(body.success).toBe(false)
      expect(body.error.code).toBe("VALIDATION_ERROR")
      expect(body.error.message.length).toBeGreaterThan(0)
    }
  })

  it("evaluates record freshness accurately", () => {
    expect(isRecordStale(null)).toBe(true)
    expect(isRecordStale(new Date())).toBe(false)
    const oldDate = new Date(Date.now() - 120 * 24 * 60 * 60 * 1000)
    expect(isRecordStale(oldDate)).toBe(true)
  })

  it("rejects negative prices in updateTestPriceWithHistory before DB access", async () => {
    const fakeDb = {} as Database

    await expect(
      updateTestPriceWithHistory(fakeDb, {
        testPriceId: "00000000-0000-4000-8000-000000000001",
        expectedVersion: 1,
        newPriceBdt: "-10.00",
        sourceId: "00000000-0000-4000-8000-000000000002",
        actorUserId: "user_1",
      }),
    ).rejects.toThrow(/ঋণাত্মক/)
  })
})
