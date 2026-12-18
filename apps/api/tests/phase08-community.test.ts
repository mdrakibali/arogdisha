import { describe, expect, it } from "vitest"

import { app } from "../src/app"
import { assertSafeProposedPayload } from "../src/modules/contributions/contributions.validation"

describe("@arogdisha/api Phase 08 reviews & contributions", () => {
  it("exposes Phase 08 routes in OpenAPI 3.1.0 and excludes removed complaints", async () => {
    const res = await app.request("/openapi.json")
    expect(res.status).toBe(200)

    const spec = (await res.json()) as { paths?: Record<string, unknown> }
    const paths = Object.keys(spec.paths ?? {})

    const expectedPaths = [
      "/api/v1/reviews",
      "/api/v1/reviews/summary",
      "/api/v1/reviews/me",
      "/api/v1/reviews/{id}",
      "/api/v1/contributions",
      "/api/v1/contributions/me",
      "/api/v1/contributions/{id}",
      "/api/v1/contributions/{id}/withdraw",
      "/api/v1/me/reviews",
      "/api/v1/me/contributions",
    ]

    for (const expected of expectedPaths) {
      expect(paths).toContain(expected)
    }

    expect(paths.some((p) => p.includes("complaint"))).toBe(false)
    expect(paths.some((p) => p.includes("experience"))).toBe(false)
  })

  it("rejects unauthenticated requests to protected review & contribution routes with 401", async () => {
    const sampleId = "00000000-0000-4000-8000-000000000001"
    const protectedRequests: Array<[string, string]> = [
      ["POST", "/api/v1/reviews"],
      ["GET", "/api/v1/reviews/me"],
      ["PATCH", `/api/v1/reviews/${sampleId}`],
      ["DELETE", `/api/v1/reviews/${sampleId}`],
      ["POST", "/api/v1/contributions"],
      ["GET", "/api/v1/contributions/me"],
      ["GET", "/api/v1/me/reviews"],
      ["GET", "/api/v1/me/contributions"],
      ["GET", `/api/v1/contributions/${sampleId}`],
      ["PATCH", `/api/v1/contributions/${sampleId}`],
      ["POST", `/api/v1/contributions/${sampleId}/withdraw`],
    ]

    for (const [method, url] of protectedRequests) {
      const res = await app.request(url, { method })
      expect(res.status, `Expected 401 for ${method} ${url}`).toBe(401)
    }
  })

  it("rejects invalid public review query params with Bangla 400", async () => {
    const invalidUrls = [
      "/api/v1/reviews?targetType=hospital&targetId=00000000-0000-4000-8000-000000000001",
      "/api/v1/reviews?targetType=doctor&targetId=not-a-uuid",
      "/api/v1/reviews?targetType=doctor&targetId=00000000-0000-4000-8000-000000000001&rating=6",
      "/api/v1/reviews/summary?targetType=doctor&targetId=bad",
    ]

    for (const url of invalidUrls) {
      const res = await app.request(url)
      expect(res.status, `Expected 400 for ${url}`).toBe(400)
      const body = (await res.json()) as {
        error: { code: string; message: string }
      }
      expect(body.error.code).toBe("VALIDATION_ERROR")
      expect(body.error.message.length).toBeGreaterThan(0)
    }
  })

  it("blocks protected and unsupported fields in contribution proposedPayload", () => {
    expect(() =>
      assertSafeProposedPayload({
        name: "নমুনা ক্লিনিক",
        phonePrimary: "01700-000000",
      }),
    ).not.toThrow()

    for (const badKey of [
      "role",
      "status",
      "publicationStatus",
      "verificationStatus",
      "submittedByUserId",
      "deletedAt",
      "unknownArbitraryField",
    ]) {
      expect(() => assertSafeProposedPayload({ [badKey]: "ADMIN" })).toThrow()
    }
  })
})
