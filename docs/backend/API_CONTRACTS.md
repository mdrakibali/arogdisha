# Arogdisha API Contracts & Envelope Conventions

- **Authoritative Package:** `@arogdisha/contracts` (`packages/contracts/src/`)
- **Validation Library:** Zod v4 (`zod@^4.6.x`) + `@hono/zod-openapi@^1.0.0`

## 1. Response Envelopes
- **Success (Single):** `{ success: true, message: string, data: T, timestamp: string }`
- **Success (Paginated):** `{ success: true, message: string, data: T[], meta: { page, limit, total, totalPages, hasMore }, timestamp: string }`
- **Error (Bangla-Only):** `{ error: { code: string, message: string, details?: Record<string, string> } }`
- **Protocol Passthrough:** `/openapi.json`, `/reference`, `/api/auth/*` (Better Auth), redirects, and `204` responses are **not** wrapped in the application envelope.

## 2. Shared DTOs & Schemas in `@arogdisha/contracts`
- `HealthResponseSchema`, `ApiErrorResponseSchema`, `PaginationMetaSchema`
- `ThakurgaonUpazilaSchema`, `ThakurgaonUpazilaSlugSchema`, `WeekdaySchema`, `WEEKDAY_LABEL_BN`
- `FacilityTypeSchema`, `FacilitySummarySchema`, `FacilityDirectoryResponseSchema`
- `DoctorSummarySchema`, `DoctorDetailSchema`, `DoctorChamberSummarySchema`, `DoctorChamberSlotSchema`
- `SpecialtyItemSchema`, `MedicalTestCatalogItemSchema`, `TestPriceSchema`, `TestPriceComparisonRowSchema`
- `PublishedReviewItemSchema`, `ContributionStatusSchema`, `ContributionSummarySchema`

