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


## Directory and diagnostic pricing

- Search accepts Thakurgaon upazila slugs and normalizes the previously supported English display names to those slugs. An upazila-filtered diagnostic result requires an offering at a published facility in that upazila.
- Clinic doctors accept `page` and `limit`. A doctor matches the selected facility, upazila, and weekday through one active chamber. Public chamber responses exclude chambers linked to draft, archived, or deleted facilities.
- Clinic prices and diagnostic comparisons return a nullable `priceBdt`. A public numeric amount requires a source, a verification timestamp, and a verified or previously verified status. Price sorting uses the same visible amount.
- `GET /api/v1/admin/test-prices` and `GET /api/v1/admin/test-prices/{id}` expose the current price version and source ID to permitted actors. The list supports page, limit, facility, test, upazila, and text search. Scoped verifiers see only records covered by active delegations.
- `POST /api/v1/admin/test-prices` uses `expectedVersion` when updating an existing price. A missing or obsolete version returns HTTP 409. A price, method, unit, or source change returns the record to pending verification. Updates to the amount write price history and the mutation writes an audit event in the same transaction.
- Facility and doctor PATCH requests preserve omitted publication fields. Doctor PATCH also preserves omitted specialties.

## Phase 02 backend completion checkpoint

Community writes validate contribution payloads against the target category before staging them. The approval service applies the same payload schemas. Owner contribution details expose `moderationHistory`, and owner review items expose nullable `rejectionFeedback`. The public review envelope and item fields are stable.

The shared Admin client exposes `getVerificationQueue`, `listSources`, `createSource`, `verifyRecord`, `getHospitalSections`, and `updateHospitalSections` with shared Zod outputs. Hospital fees use a nullable decimal BDT string and never infer a missing price. See the [Phase 02 report](../audits/PHASE_02_BACKEND_CONTRACT_COMPLETION.md) for remaining contract coverage.
