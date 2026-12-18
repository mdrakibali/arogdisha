# Arogdisha API Routes Registry

- **Prefix:** `/api/v1`
- **Documentation:** `/openapi.json` (OpenAPI 3.1.0), `/reference` (Scalar UI)

## 1. Implemented Endpoints (Phase 04–08)

| Method | Path | Access | DB | Purpose |
| --- | --- | --- | --- | --- |
| `GET` | `/health` | Public | No | Edge liveness probe |
| `GET` | `/api/v1/health` | Public | No | Versioned liveness probe |
| `GET` | `/api/v1/ready` | Public | Yes (`SELECT 1`) | Bounded readiness check |
| `ALL` | `/api/auth/*` | Public / Session | Yes | Better Auth Google OAuth, session, sign-out |
| `GET` | `/api/v1/me` | Authenticated | No (session) | Safe current user DTO + permissions |
| `PATCH` | `/api/v1/me` | Authenticated | Yes | Update display name (strict allowlist) |
| `DELETE` | `/api/v1/me` | Authenticated | Yes | Anonymize & deactivate own account |
| `GET` | `/api/v1/home` | Public | Yes | Bounded homepage directory counts, upazilas & emergency contacts |
| `GET` | `/api/v1/upazilas` | Public | Yes | List 5 Thakurgaon upazilas |
| `GET` | `/api/v1/specialties` | Public | Yes | List medical specialties |
| `GET` | `/api/v1/hospital` | Public | Yes | Thakurgaon 250-bed hospital profile (`PUBLISHED` only) |
| `GET` | `/api/v1/hospital/departments` | Public | Yes | Hospital departments |
| `GET` | `/api/v1/hospital/services` | Public | Yes | Hospital facility services |
| `GET` | `/api/v1/hospital/fees` | Public | Yes | Hospital government fees |
| `GET` | `/api/v1/hospital/doctors` | Public | Yes | Hospital-affiliated doctors (paginated) |
| `GET` | `/api/v1/hospital/contacts` | Public | Yes | Hospital & national emergency contacts |
| `GET` | `/api/v1/doctors` | Public | Yes | Paginated doctor directory (`upazila`, `specialty`, `facilityId`, `weekday`, `search`, `sort`) |
| `GET` | `/api/v1/doctors/:slug` | Public | Yes | Doctor profile with specialties & chambers (`PUBLISHED` only) |
| `GET` | `/api/v1/doctors/:id/chambers` | Public | Yes | Active chambers & schedule slots for doctor UUID |
| `GET` | `/api/v1/clinics` | Public | Yes | Paginated clinics & diagnostic centers (`upazila`, `search`) |
| `GET` | `/api/v1/clinics/:slug` | Public | Yes | Clinic/diagnostic detail (`PUBLISHED` only) |
| `GET` | `/api/v1/clinics/:id/doctors` | Public | Yes | Published doctors practicing at clinic UUID |
| `GET` | `/api/v1/clinics/:id/chambers` | Public | Yes | Active chambers & slots at clinic UUID |
| `GET` | `/api/v1/clinics/:id/services` | Public | Yes | Services offered by clinic UUID |
| `GET` | `/api/v1/clinics/:id/tests` | Public | Yes | Diagnostic test prices at clinic UUID |
| `GET` | `/api/v1/blood-banks` | Public | Yes | Paginated blood banks (`PUBLISHED`, `blood_bank` only; no blood sales) |
| `GET` | `/api/v1/blood-banks/:slug` | Public | Yes | Blood bank detail (`PUBLISHED` only) |
| `GET` | `/api/v1/blood-banks/:id/services` | Public | Yes | Services offered by blood bank UUID |
| `GET` | `/api/v1/blood-banks/:id/fees` | Public | Yes | Blood screening & processing fees (`NULL` = unknown) |
| `GET` | `/api/v1/pharmacies` | Public | Yes | Paginated pharmacies (`PUBLISHED`, `pharmacy` only) |
| `GET` | `/api/v1/pharmacies/:slug` | Public | Yes | Pharmacy detail (`PUBLISHED` only) |
| `GET` | `/api/v1/pharmacies/:id/services` | Public | Yes | Services offered by pharmacy UUID |
| `GET` | `/api/v1/ambulances` | Public | Yes | Paginated ambulance directory (`upazila`, `vehicleType`, `coverageArea`, `q`, `sort`) |
| `GET` | `/api/v1/ambulances/:slug` | Public | Yes | Ambulance detail (`PUBLISHED` only) |
| `GET` | `/api/v1/ambulances/:id/fares` | Public | Yes | Published fare info (`NULL` = unknown/negotiable) |
| `GET` | `/api/v1/emergency/contacts` | Public | Yes | Verified public emergency contacts & helplines (`category`, `upazila`) |
| `GET` | `/api/v1/tests` | Public | Yes | Paginated diagnostic test catalog (`category`, `upazila`, `search`, `sort`) |
| `GET` | `/api/v1/tests/:slug` | Public | Yes | Diagnostic test detail by slug |
| `GET` | `/api/v1/tests/:id/prices` | Public | Yes | Facility-wise test prices (`NULLS LAST` explicit ordering) |
| `GET` | `/api/v1/tests/:id/facilities` | Public | Yes | Published facilities offering test UUID with price |
| `GET` | `/api/v1/search` | Public | Yes | Cross-entity public search (`hospital`, `clinic_diagnostic`, `doctor`, `test`, `blood_bank`, `pharmacy`, `ambulance`, `emergency`) |
| `POST` | `/api/v1/reviews` | Authenticated | Yes | Submit review (`PENDING` initial status, 1 active per user/target) |
| `GET` | `/api/v1/reviews` | Public | Yes | List `APPROVED` reviews (`targetType`, `targetId`, `rating`, `sort`) |
| `GET` | `/api/v1/reviews/summary` | Public | Yes | Approved-only rating average & 1–5 distribution |
| `GET` | `/api/v1/reviews/me` | Authenticated | Yes | List own non-deleted reviews |
| `GET` | `/api/v1/reviews/:id` | Public | Yes | Single `APPROVED` review detail |
| `PATCH` | `/api/v1/reviews/:id` | Authenticated (Owner) | Yes | Edit own review (resets to `PENDING`) |
| `DELETE` | `/api/v1/reviews/:id` | Authenticated (Owner) | Yes | Soft-delete own review |
| `POST` | `/api/v1/contributions` | Authenticated | Yes | Submit new entity or correction (`staged_revisions`, `PENDING`) |
| `GET` | `/api/v1/contributions/me` | Authenticated | Yes | List own contributions |
| `GET` | `/api/v1/contributions/:id` | Authenticated (Owner) | Yes | Get own contribution & staged revision |
| `PATCH` | `/api/v1/contributions/:id` | Authenticated (Owner) | Yes | Edit own `DRAFT`/`PENDING`/`NEEDS_REVISION` contribution |
| `POST` | `/api/v1/contributions/:id/withdraw` | Authenticated (Owner) | Yes | Withdraw own editable contribution |
| `GET` | `/openapi.json` | Public | No | Generated OpenAPI 3.1 spec |
| `GET` | `/reference` | Public | No | Scalar interactive API docs |

## 2. Proposed, Deferred & Removed Endpoints

| Domain | Planned Endpoints | Access / Status |
| --- | --- | --- |
| **Complaints (Removed)** | — | **Removed** per owner decision (no tables, routes, or permissions) |
| **Review Content Reporting & Experiences (Deferred)** | `POST /api/v1/reviews/:id/report`, `/api/v1/experiences*` | **Deferred** (no tables in current schema) |
| **Medicines (R1.5 Deferred)** | `GET /api/v1/medicines*`, `/pharmacies/:id/medicines` | **Deferred** (no schema in MVP) |
| **Storage (Phase 09)** | `POST /api/v1/files/upload` | Authenticated / Admin |
| **Admin & Moderation (Phase 09)** | `/api/v1/admin/*` (specialties, tests, hospitals, doctors, facilities, test-prices, submissions, reviews, verification, contributors, audit-log) | `Verifier` (scoped), `Moderator`, `Admin` |

