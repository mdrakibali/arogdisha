import { describe, expect, it } from "vitest"

import {
  ApiErrorResponseSchema,
  FacilityDirectoryResponseSchema,
  FacilitySummarySchema,
  FacilityTypeSchema,
  HealthResponseSchema,
  TestPriceSchema,
  ThakurgaonUpazilaSchema,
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

    expect(
      ApiErrorResponseSchema.safeParse({
        error: { code: "", messageBn: "অনুরোধটি সঠিক নয়", messageEn: "" },
      }).success,
    ).toBe(false)
  })

  it("enforces controlled facility types, Thakurgaon upazilas, and safe URLs", () => {
    expect(FacilityTypeSchema.safeParse("ambulance").success).toBe(true)
    expect(FacilityTypeSchema.safeParse("unknown_type").success).toBe(false)
    expect(ThakurgaonUpazilaSchema.safeParse("Pirganj").success).toBe(true)
    expect(ThakurgaonUpazilaSchema.safeParse("Dhaka").success).toBe(false)

    const badUrl = FacilitySummarySchema.safeParse({
      id: "fac_test",
      facilityType: "hospital",
      nameBn: "কাল্পনিক হাসপাতাল",
      nameEn: "Fictional Hospital",
      upazila: "Thakurgaon Sadar",
      googleMapsUrl: "javascript:alert(1)",
      source: "Synthetic contract test",
      lastVerifiedAt: "2026-12-01T10:00:00Z",
      isStale: false,
    })
    expect(badUrl.success).toBe(false)

    const badDate = FacilitySummarySchema.safeParse({
      id: "fac_test",
      facilityType: "hospital",
      nameBn: "কাল্পনিক হাসপাতাল",
      nameEn: "Fictional Hospital",
      upazila: "Thakurgaon Sadar",
      source: "Synthetic contract test",
      lastVerifiedAt: "not-a-date",
      isStale: false,
    })
    expect(badDate.success).toBe(false)
  })

  it("rejects negative prices and non-BDT currencies", () => {
    expect(
      TestPriceSchema.safeParse({
        amount: -1,
        currency: "BDT",
        unit: "per test",
        source: "Synthetic contract test",
        lastVerifiedAt: "2026-12-01T10:00:00Z",
        isStale: false,
      }).success,
    ).toBe(false)

    expect(
      TestPriceSchema.safeParse({
        amount: 400,
        currency: "USD",
        unit: "per test",
        source: "Synthetic contract test",
        lastVerifiedAt: "2026-12-01T10:00:00Z",
        isStale: false,
      }).success,
    ).toBe(false)
  })

  it("validates API health response contract", () => {
    expect(
      HealthResponseSchema.safeParse({
        success: true,
        status: "ok",
        service: "arogdisha-api",
        version: "0.1.0",
        environment: "development",
        requestId: "req_123",
        timestamp: "2026-12-18T05:00:00.000Z",
      }).success,
    ).toBe(true)
  })
})
