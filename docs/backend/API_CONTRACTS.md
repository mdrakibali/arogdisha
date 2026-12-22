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
- Clinic and hospital doctor lists accept `page` and `limit`. A doctor matches the selected facility, upazila, and weekday through one active chamber. Public chamber responses exclude chambers linked to draft, archived, deleted, or sample facilities.
- Clinic prices and diagnostic comparisons return a nullable `priceBdt`. A public numeric amount requires a source, a verification timestamp, and a verified or previously verified status. Price sorting uses the same visible amount.
- `GET /api/v1/admin/test-prices` and `GET /api/v1/admin/test-prices/{id}` expose the current price version, source ID and nullable `archivedAt` to permitted actors. The active list supports page, limit, facility, test, upazila, verification status and text search. Scoped verifiers see only records covered by active delegations.
- `POST /api/v1/admin/test-prices` requires `expectedVersion` when updating an active price. An obsolete version returns HTTP 409. An archived offering can be restored through the same operation. A price, method, unit, or source change returns the record to pending verification. Updates to the amount write price history and the mutation writes an audit event in the same transaction.
- Facility and doctor PATCH requests preserve omitted publication fields. Doctor PATCH also preserves omitted specialties.

## Phase 02 backend completion checkpoint

Community writes validate contribution payloads against the target category before staging them. The approval service applies the same payload schemas. Owner contribution details expose `moderationHistory`, and owner review items expose nullable `rejectionFeedback`. The public review envelope and item fields are stable.

The shared Admin client covers the verification queue, decisions and history, source selection, hospital sections, blood-bank and facility services, emergency contacts, diagnostic lookups and archive results. Public chamber, hospital and blood-bank fees are nullable decimal BDT strings. Numeric amounts require recorded provenance and qualifying verification. These responses expose source name, last verification time and `isStale`. The public diagnostic comparison routes share `facilityId`, upazila, pagination and sort schemas with their typed client. See the [Phase 02 report](../audits/PHASE_02_BACKEND_CONTRACT_COMPLETION.md) for verification evidence.

Public doctor, facility and hospital-step payloads may include a nullable `imageUrl` pointing at `/api/v1/media/{fileId}`. Binary media responses are not wrapped in the JSON envelope. The typed media client covers public retrieval, authorized private retrieval, multipart upload and deletion.

## Phase 04 Admin contract changes

- `AdminCatalogSearchQuerySchema` defines bounded search and pagination for active catalog records.
- `AdminDoctorCreateSchema` adds an optional set of initial chambers to the existing doctor input. The doctor, facility and chamber update schemas accept `expectedVersion` when the caller has read a versioned record.
- `AdminArchiveInputSchema` accepts an optional audit reason. Facility input can reference a single existing image uploaded for facility use.
- `AdminContributionDetailSchema` includes restricted moderation history, publication timing and conflict metadata. Verification queue records can include public contact and registry fields, and Admin audit events can include the actor's current role.
