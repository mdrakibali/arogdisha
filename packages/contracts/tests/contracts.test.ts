import { describe, expect, it } from "vitest"

import {
  AmbulanceFareItemSchema,
  AmbulanceSummarySchema,
  ApiErrorResponseSchema,
  BloodBankServiceFeeItemSchema,
  ContributionDetailSchema,
  ContributionSubmissionSchema,
  ContributionSummarySchema,
  DoctorSummarySchema,
  EmergencyContactItemSchema,
  FacilityDirectoryResponseSchema,
  FacilitySummarySchema,
  FacilityTypeSchema,
  HealthResponseSchema,
  HomeSummarySchema,
  HospitalDepartmentItemSchema,
  HospitalFeeItemSchema,
  PaginationMetaSchema,
  PublicFacilityDetailSchema,
  PublishedReviewItemSchema,
  RatingSummarySchema,
  ReviewSubmissionSchema,
  SearchResultItemSchema,
  SpecialtyItemSchema,
  TestPriceComparisonRowSchema,
  TestPriceSchema,
  ThakurgaonUpazilaSchema,
  UpazilaItemSchema,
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

  it("validates the standard Bangla error envelope", () => {
    expect(
      ApiErrorResponseSchema.safeParse({
        error: {
          code: "INVALID_QUERY",
          message: "অনুরোধটি সঠিক নয়",
        },
      }).success,
    ).toBe(true)

    expect(
      ApiErrorResponseSchema.safeParse({
        error: { code: "", message: "অনুরোধটি সঠিক নয়" },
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

  it("validates shared pagination, specialty, and review contracts", () => {
    expect(
      PaginationMetaSchema.safeParse({
        page: 1,
        limit: 20,
        total: 42,
        totalPages: 3,
        hasMore: true,
      }).success,
    ).toBe(true)

    expect(
      SpecialtyItemSchema.safeParse({
        id: "spec_1",
        slug: "medicine",
        name: "মেডিসিন",
      }).success,
    ).toBe(true)

    expect(
      PublishedReviewItemSchema.safeParse({
        id: "rev_1",
        authorName: "মো. করিম",
        rating: 5,
        comment: "খুব ভালো সেবা।",
        publishedAt: "2026-12-18T05:00:00.000Z",
      }).success,
    ).toBe(true)

    expect(
      DoctorSummarySchema.safeParse({
        id: "doc_1",
        slug: "dr-sample",
        fullName: "ডা. নমুনা",
        degrees: "এমবিবিএস, এফসিপিএস",
        specialties: [{ id: "sp_1", slug: "medicine", name: "মেডিসিন" }],
        publicationStatus: "PUBLISHED",
        verificationStatus: "VERIFIED",
      }).success,
    ).toBe(true)

    expect(
      TestPriceComparisonRowSchema.safeParse({
        id: "tp_1",
        testId: "test_1",
        testName: "সম্পূর্ণ রক্ত পরীক্ষা (CBC)",
        facilityId: "fac_1",
        facilitySlug: "sample-clinic",
        facilityName: "নমুনা ডায়াগনস্টিক",
        facilityType: "clinic_diagnostic",
        upazila: "Thakurgaon Sadar",
        priceBdt: "400.00",
        currency: "BDT",
        verificationStatus: "VERIFIED",
        lastVerifiedAt: "2026-12-18T05:00:00.000Z",
      }).success,
    ).toBe(true)

    expect(
      ContributionSummarySchema.safeParse({
        id: "con_1",
        category: "doctor",
        status: "PENDING",
        version: 1,
        createdAt: "2026-12-18T05:00:00.000Z",
        updatedAt: "2026-12-18T05:00:00.000Z",
      }).success,
    ).toBe(true)

    expect(
      UpazilaItemSchema.safeParse({
        id: "upz_1",
        slug: "sadar",
        name: "ঠাকুরগাঁও সদর",
        district: "ঠাকুরগাঁও",
      }).success,
    ).toBe(true)

    expect(
      PublicFacilityDetailSchema.safeParse({
        id: "fac_1",
        slug: "sample-clinic",
        facilityType: "clinic_diagnostic",
        name: "নমুনা ডায়াগনস্টিক",
        overview: null,
        upazilaName: "ঠাকুরগাঁও সদর",
        location: {
          address: "বঙ্গবন্ধু সড়ক",
          latitude: null,
          longitude: null,
          googleMapsUrl: null,
        },
        phonePrimary: "01700-000000",
        phoneSecondary: null,
        email: null,
        openingHours: "সকাল ৮:০০ – রাত ১০:০০",
        dghsCode: null,
        licenseNo: null,
        publicationStatus: "PUBLISHED",
        verificationStatus: "PENDING",
        sourceName: null,
        sourceUrl: null,
        lastVerifiedAt: null,
        isStale: true,
      }).success,
    ).toBe(true)

    expect(
      HospitalDepartmentItemSchema.safeParse({
        id: "dept_1",
        name: "মেডিসিন বিভাগ",
        floorOrBuilding: "দ্বিতীয় তলা",
        opdHours: null,
        sortOrder: 0,
      }).success,
    ).toBe(true)

    expect(
      HospitalFeeItemSchema.safeParse({
        id: "fee_1",
        serviceName: "বহির্বিভাগ টিকিট",
        feeBdt: "10.00",
        counterLocation: "বহির্বিভাগ কাউন্টার",
        sourceName: null,
        lastVerifiedAt: null,
        isStale: true,
      }).success,
    ).toBe(true)

    expect(
      SearchResultItemSchema.safeParse({
        id: "doc_1",
        entityType: "doctor",
        title: "ডা. নমুনা চিকিৎসক",
        subtitle: "এমবিবিএস",
        slug: "sample-doctor-1",
        upazila: "sadar",
      }).success,
    ).toBe(true)

    expect(
      BloodBankServiceFeeItemSchema.safeParse({
        id: "bb_fee_1",
        serviceName: "ব্লাড স্ক্রিনিং ও গ্রুপিং",
        serviceFeeBdt: null,
        sourceName: null,
        lastVerifiedAt: null,
        isStale: true,
      }).success,
    ).toBe(true)

    expect(
      AmbulanceSummarySchema.safeParse({
        id: "amb_1",
        slug: "sample-ambulance-sadar",
        name: "নমুনা অ্যাম্বুলেন্স সেবা",
        upazilaSlug: "sadar",
        upazilaName: "ঠাকুরগাঁও সদর",
        address: null,
        phonePrimary: "01700-000012",
        phoneSecondary: null,
        vehicleType: "এসি অ্যাম্বুলেন্স",
        coverageArea: "ঠাকুরগাঁও জেলা",
        publishedFareBdt: null,
        verificationStatus: "PENDING",
        sourceName: null,
        lastVerifiedAt: null,
        isStale: true,
      }).success,
    ).toBe(true)

    expect(
      AmbulanceFareItemSchema.safeParse({
        ambulanceId: "amb_1",
        ambulanceName: "নমুনা অ্যাম্বুলেন্স সেবা",
        vehicleType: "এসি অ্যাম্বুলেন্স",
        coverageArea: "ঠাকুরগাঁও জেলা",
        publishedFareBdt: "1500.00",
        fareNote: "প্রকাশিত ভাড়া",
        sourceName: null,
        lastVerifiedAt: null,
        isStale: false,
      }).success,
    ).toBe(true)

    expect(
      EmergencyContactItemSchema.safeParse({
        id: "em_1",
        upazilaSlug: null,
        upazilaName: null,
        title: "স্বাস্থ্য বাতায়ন",
        phone: "16263",
        category: "national_helpline",
        is247: true,
        sourceName: null,
        lastVerifiedAt: null,
        isStale: true,
      }).success,
    ).toBe(true)

    expect(
      HomeSummarySchema.safeParse({
        counts: {
          hospitals: 1,
          clinics: 2,
          doctors: 3,
          bloodBanks: 1,
          pharmacies: 1,
          ambulances: 2,
          tests: 4,
          emergencyContacts: 2,
        },
        upazilas: [
          {
            id: "upz_1",
            slug: "sadar",
            name: "ঠাকুরগাঁও সদর",
            district: "ঠাকুরগাঁও",
          },
        ],
        featuredEmergencyContacts: [],
      }).success,
    ).toBe(true)

    expect(
      RatingSummarySchema.safeParse({
        averageRating: null,
        totalReviews: 0,
        distribution: { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 },
      }).success,
    ).toBe(true)

    expect(
      ReviewSubmissionSchema.safeParse({
        targetType: "doctor",
        targetId: "00000000-0000-4000-8000-000000000001",
        rating: 6,
        comment: "খুব ভালো ডাক্তার।",
      }).success,
    ).toBe(false)

    expect(
      ContributionSubmissionSchema.safeParse({
        category: "correction",
        proposedPayload: { phonePrimary: "01700-000000" },
      }).success,
    ).toBe(false)

    expect(
      ContributionDetailSchema.safeParse({
        id: "con_1",
        category: "correction",
        status: "PENDING",
        version: 1,
        createdAt: "2026-12-18T05:00:00.000Z",
        updatedAt: "2026-12-18T05:00:00.000Z",
        baseVersion: 1,
        proposedPayload: { phonePrimary: "01700-000000" },
        diffSummary: { changedFields: ["phonePrimary"] },
        appliedAt: null,
        conflict: false,
        currentTargetVersion: null,
      }).success,
    ).toBe(true)
  })
})
