# Arogdisha Backend Development Progress

## Status Legend

- `NOT_STARTED` — Work has not begun.
- `IN_PROGRESS` — Work is actively underway.
- `IN_REVIEW` — Deliverables complete locally; awaiting owner approval.
- `COMPLETED` — Verified and approved.

---

## Current Phase

- **Active Phase:** `Phase 09C — Backend repair and integration readiness` (`IN_REVIEW` — local verification complete; awaiting owner approval before Phase 10)
- **Pre-integration completion:** `IN_REVIEW` on `fix/backend-pre-integration-completion`. Cache, rate-limit, media retrieval and fixture remediation are implemented locally. Disposable PostgreSQL integrity tests passed, and the development Neon schema now matches migrations `0000`–`0010`. Frontend integration is still not approved.
- **Final backend refinement:** `COMPLETED` locally on `fix/final-backend-refinement` at `d8ccc74`. Unique KV invalidation tokens, tighter mutation mapping, authentication rate limits, cookie-only Turnstile, Drizzle `search_path=public`, mobile limiter ordering, and Web pass-through cleanup are in place. Local frontend API integration is `READY`. Staging, mobile end-to-end and production remain `NOT_READY`.

---

## Phase Tracker

| Phase         | Title                                                                          | Status                | Notes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------- | ------------------------------------------------------------------------------ | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Phase 01      | Backend Architecture & Repository Audit                                        | `COMPLETED`           | Existing repo & `yourcr-backend` audited; architecture docs authored.                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Phase 02      | Monorepo & `apps/api` Scaffold + Contracts                                     | `COMPLETED`           | `apps/api` & `@arogdisha/contracts` verified locally.                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Phase 03      | Database Schema, Neon & Hyperdrive Setup                                       | `COMPLETED` _(Local)_ | 32 Drizzle tables implemented (31 MVP + Better Auth `jwks`); external DB migration deferred until Neon `DATABASE_URL` is configured.                                                                                                                                                                                                                                                                                                                                                             |
| Phase 04      | Core API Infrastructure & Foundation                                           | `COMPLETED`           | Runtime Zod env config, `bodyLimit`, `dbMiddleware`, `GET /api/v1/ready`, `@arogdisha/api-client`, and Phase 04 tests verified.                                                                                                                                                                                                                                                                                                                                                                  |
| Phase 05      | Authentication & Authorization (Better Auth)                                   | `COMPLETED`           | `better-auth@1.7.30` Google OAuth + Drizzle adapter, `/api/auth/*`, `optionalAuth`/`requireAuth`/`requireRole`/`requirePermission`/`verifyScopedDelegation`/`assertResourceOwnership`, `GET/PATCH/DELETE /api/v1/me`, `role_delegations.expires_at` migration (`0001_harsh_stature.sql`), `provision-admin.ts`, Web & Admin auth integration, and auth/RBAC tests implemented. Real Google OAuth flow & external DB untested locally.                                                            |
| Phase 06      | Public Healthcare Directory & Search APIs                                      | `COMPLETED`           | Implemented `geography`, `specialties`, `facilities`, `hospital`, `doctors`, `clinics`, `tests` (with transaction-safe `updateTestPriceWithHistory`), and `search` modules; `@arogdisha/contracts` directory schemas & `@arogdisha/api-client` `createDirectoryClient`; synthetic dev fixtures restricted to local seeds. External Neon PostgreSQL query/EXPLAIN verification deferred until `DATABASE_URL` is configured.                                                                       |
| Phase 07      | Blood Banks, Pharmacies, Ambulances, Emergency Services & Directory Completion | `COMPLETED`           | Implemented `blood-banks` (reusing `facilities.service` + `blood_bank_services` fee queries; no blood sales), `pharmacies` (reusing `facilities.service`; medicines deferred to R1.5), `ambulances` (`ambulance_services` + `/fares`), `emergency` (`GET /api/v1/emergency/contacts`), `home` (`GET /api/v1/home`), and extended `search`; updated `@arogdisha/contracts`, `@arogdisha/api-client`, and synthetic `seed-phase07-fixtures.ts`.                                                    |
| Phase 08      | Reviews, Contributions & Data Correction                                       | `COMPLETED`           | Confirmed zero active `complaints` references (removed scope). Implemented `reviews` (submit, duplicate check, public `APPROVED`-only list, rating aggregation, owner edit/soft-delete, `moderateReview` foundation) and `contributions` (allowlist validation, `staged_revisions`, optimistic concurrency `version`, owner edit/withdraw, `moderateContribution` foundation). Review reporting & community experiences deferred (no tables in current schema).                                  |
| Phase 09      | Admin Moderation, Delegation, R2 Uploads & Audit APIs                          | `IN_REVIEW`           | Implemented `/api/v1/admin/*`: `dashboard`, `audit-events` (append-only), `users` (suspend/reactivate + session revocation + last-admin guard), `role-delegations` (scoped upazila/category), `doctors`/`specialties`/`chambers`, `facilities`/`ambulances`/`emergency`, `tests`/`test-prices` (with `updateTestPriceWithHistory`), `sources`/`verification`, `reviews` & `contributions` moderation queues, and `files/upload` (R2); extended `@arogdisha/contracts` & `@arogdisha/api-client`. |
| Phase 09B/09C | Backend repair, account APIs, and auth readiness                               | `IN_REVIEW`           | Owner commit `1991c25` preserved. Phase 09C fixed API TypeScript, route-handler typing, and OAuth redirect checks. Local tests, lint, typecheck, builds, migration check, and Worker dry run passed. Live Google OAuth and external database checks remain unrun.                                                                                                                                                                                                                                |
| Phase 10      | Complete Web & Admin API Integration                                           | `NOT_STARTED`         | Mapping is in `FRONTEND_API_MAPPING.md`. Do not start until this phase is approved.                                                                                                                                                                                                                                                                                                                                                                                                              |

---

## Phase 08 Review & Contribution Lifecycles

```mermaid
stateDiagram-v2
  [*] --> PENDING: POST /api/v1/reviews
  PENDING --> APPROVED: moderateReview()
  PENDING --> REJECTED: moderateReview()
  APPROVED --> PENDING: PATCH /api/v1/reviews/:id
  PENDING --> [*]: DELETE (soft-delete)
  APPROVED --> [*]: DELETE (soft-delete)
```

```mermaid
stateDiagram-v2
  [*] --> PENDING: POST /api/v1/contributions + staged_revisions
  PENDING --> NEEDS_REVISION: moderateContribution()
  NEEDS_REVISION --> PENDING: PATCH /api/v1/contributions/:id
  PENDING --> WITHDRAWN: POST /withdraw
  NEEDS_REVISION --> WITHDRAWN: POST /withdraw
  PENDING --> APPROVED: moderateContribution() + appliedAt
  PENDING --> REJECTED: moderateContribution()
```

---

## Phase 07 Blood Bank, Pharmacy, Ambulance & Emergency Architecture

```mermaid
flowchart LR
  Upazilas["upazilas (5 Thakurgaon)"] --> Facilities["healthcare_facilities"]
  Facilities -->|"facility_type = blood_bank"| BBServices["blood_bank_services (screening/processing fees, NULL=unknown)"]
  Facilities -->|"facility_type = blood_bank | pharmacy"| FacServices["facility_services"]
  Upazilas --> Ambulances["ambulance_services (published_fare_bdt, NULL=unknown)"]
  Upazilas --> Emergency["emergency_contacts (short codes & local phones)"]
  Home["GET /api/v1/home"] --> Facilities
  Home --> Ambulances
  Home --> Emergency
  Search["GET /api/v1/search"] --> Facilities
  Search --> Ambulances
  Search --> Emergency
```

---

## Phase 06 Directory & Price Update Architecture

```mermaid
flowchart LR
  Upazilas["upazilas (5 Thakurgaon)"] --> Facilities["healthcare_facilities (hospital | clinic_diagnostic)"]
  Facilities --> Dept["hospital_departments"]
  Facilities --> Fees["hospital_fees"]
  Facilities --> Services["facility_services"]
  Facilities --> Chambers["doctor_chambers"]
  Doctors["doctors"] --> DocSpec["doctor_specialties"] --> Specialties["specialties"]
  Doctors --> Chambers --> Slots["doctor_chamber_slots (weekday enum, Asia/Dhaka)"]
  Facilities --> TestPrices["test_prices (numeric 12,2, NULL=unknown)"]
  MedicalTests["medical_tests"] --> TestPrices --> PriceHistory["test_price_history"]
```

---

## Phase 09C handover checkpoint

- **Completed:** API TypeScript repair, `catchAsyncWithDb` route typing, OAuth redirect allowlist tests, local auth/JWT/account regression tests, lint, Web build, Admin build, migration check, Worker dry run.
- **Modified in this repair:** `apps/api/src/lib/auth/auth.config.ts`, `apps/api/src/types/env.ts`, `apps/api/src/utils/catchAsync.ts`, `apps/api/tests/auth-transport.test.ts`, and the backend docs listed in the Phase 09C report.
- **Last command:** `npm run build --workspace=@arogdisha/web && npm run build --workspace=@arogdisha/admin` (exit 0). Earlier `npm test`, `npm run typecheck`, `npm run lint`, `npm run db:check --workspace=@arogdisha/api`, and `npm run build --workspace=@arogdisha/api` also exited 0 after the lint fix.
- **Last test result:** `@arogdisha/api` 94 tests passed, including `tests/auth-transport.test.ts` (8 tests).
- **Remaining:** Live Google OAuth, external Neon migration, and an approved native session handoff. Do not start Phase 10 until the owner approves.
- **Next action:** Owner review of `fix/phase-09b-backend-readiness`. No commit was created for the Phase 09C repair.

---

## Pre-integration audit checkpoint (2026-12-18)

- **Report:** [docs/audits/PRE_INTEGRATION_AUDIT.md](../audits/PRE_INTEGRATION_AUDIT.md). Status `CONDITIONALLY_READY`.
- **Backend changes in the audit (uncommitted, branch `chore/pre-integration-audit`):** published-doctor guard on `GET /doctors/{id}/chambers`; fail-closed `isDeployedAuth`; `GET /me` returns scoped `delegations`; 12 new Admin endpoints (doctor/facility detail reads, ambulance list/detail/update/archive, chamber update/deactivate, specialty and test detail/update); typed Admin lists with `q`/status/upazila/specialty filters; internal columns removed from Admin responses; verification reset on material ambulance/chamber edits; `ILIKE` wildcard escaping; `GoogleMapsUrlSchema`; seed allowlist guard.
- **Tests:** `@arogdisha/api` 24 files / 158 tests, `@arogdisha/contracts` 11, `@arogdisha/api-client` 13, all passing with the turbo cache bypassed. All database tests mock `pg.Client`; **nothing has run against a real PostgreSQL**, and no new migration was shipped because none could be tested.
- **Still open (see report Section 22):** rate limiting/Turnstile, review author display, per-environment Hyperdrive/R2 ids, contribution approval scope and payload shape, write APIs for hospital child resources and emergency contacts, verification stamps for chambers/hospital fees/blood-bank services, recommended additive migrations, real-database integration tests.
- **Next action:** owner review; do not start Phase 10 (Web/Admin integration) until approved.
