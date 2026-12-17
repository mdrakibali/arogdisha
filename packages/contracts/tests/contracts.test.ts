import { describe, expect, it } from "vitest"

import {
  ApiErrorResponseSchema,
  FacilityDirectoryResponseSchema,
  TestPriceSchema,
} from "../src/index"

describe("shared API contracts", () => {
  it("accepts an empty paginated directory", () => {
    expect(
      FacilityDirectoryResponseSchema.safeParse({
        items: [],
        page: 1,
        limit: 20,
        total: 0,
        hasMore: false,
      }).success,
    ).toBe(true)
  })

  it("rejects unpublished or private fields in public facility records", () => {
    const result = FacilityDirectoryResponseSchema.safeParse({
      items: [
        {
          id: "fac_test",
          facilityType: "hospital",
          nameBn: "কাল্পনিক হাসপাতাল",
          nameEn: "Fictional Hospital",
          upazila: "Thakurgaon Sadar",
          source: "Synthetic contract test",
          lastVerifiedAt: "2026-12-01T10:00:00Z",
          isStale: false,
          contributorEmail: "private@example.test",
        },
      ],
      page: 1,
      limit: 20,
      total: 1,
      hasMore: false,
    })

    expect(result.success).toBe(false)
  })

  it("preserves unavailable prices as null", () => {
    const result = TestPriceSchema.parse({
      amount: null,
      currency: "BDT",
      unit: null,
      source: "Synthetic contract test",
      lastVerifiedAt: "2026-12-01T10:00:00Z",
      isStale: false,
    })

    expect(result.amount).toBeNull()
  })

  it("validates the standard bilingual error envelope", () => {
    expect(
      ApiErrorResponseSchema.safeParse({
        error: {
          code: "INVALID_QUERY",
          messageBn: "অনুরোধটি সঠিক নয়",
          messageEn: "The request is invalid",
        },
      }).success,
    ).toBe(true)
  })
})
