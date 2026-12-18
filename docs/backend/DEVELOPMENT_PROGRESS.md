# Arogdisha Backend Development Progress

## Status Legend
- `NOT_STARTED` — Work has not begun.
- `IN_PROGRESS` — Work is actively underway.
- `IN_REVIEW` — Deliverables complete locally; awaiting owner approval.
- `COMPLETED` — Verified and approved.

---

## Current Phase
- **Active Phase:** `Phase 07 — Blood Banks, Pharmacies, Ambulances, Emergency Services & Directory Completion` (`IN_REVIEW` — Awaiting Approval Before Phase 08)

---

## Phase Tracker

| Phase | Title | Status | Notes |
| --- | --- | --- | --- |
| Phase 01 | Backend Architecture & Repository Audit | `COMPLETED` | Existing repo & `yourcr-backend` audited; architecture docs authored. |
| Phase 02 | Monorepo & `apps/api` Scaffold + Contracts | `COMPLETED` | `apps/api` & `@arogdisha/contracts` verified locally. |
| Phase 03 | Database Schema, Neon & Hyperdrive Setup | `COMPLETED` *(Local)* | 31 MVP Drizzle tables implemented; external DB migration deferred until Neon `DATABASE_URL` is configured. |
| Phase 04 | Core API Infrastructure & Foundation | `COMPLETED` | Runtime Zod env config, `bodyLimit`, `dbMiddleware`, `GET /api/v1/ready`, `@arogdisha/api-client`, and Phase 04 tests verified. |
| Phase 05 | Authentication & Authorization (Better Auth) | `COMPLETED` | `better-auth@1.7.30` Google OAuth + Drizzle adapter, `/api/auth/*`, `optionalAuth`/`requireAuth`/`requireRole`/`requirePermission`/`verifyScopedDelegation`/`assertResourceOwnership`, `GET/PATCH/DELETE /api/v1/me`, `role_delegations.expires_at` migration (`0001_harsh_stature.sql`), `provision-admin.ts`, Web & Admin auth integration, and auth/RBAC tests implemented. Real Google OAuth flow & external DB untested locally. |
| Phase 06 | Public Healthcare Directory & Search APIs | `COMPLETED` | Implemented `geography`, `specialties`, `facilities`, `hospital`, `doctors`, `clinics`, `tests` (with transaction-safe `updateTestPriceWithHistory`), and `search` modules; `@arogdisha/contracts` directory schemas & `@arogdisha/api-client` `createDirectoryClient`; synthetic `isSample` dev seed fixtures. External Neon PostgreSQL query/EXPLAIN verification deferred until `DATABASE_URL` is configured. |
| Phase 07 | Blood Banks, Pharmacies, Ambulances, Emergency Services & Directory Completion | `IN_REVIEW` | Implemented `blood-banks` (reusing `facilities.service` + `blood_bank_services` fee queries; no blood sales), `pharmacies` (reusing `facilities.service`; medicines deferred to R1.5), `ambulances` (`ambulance_services` + `/fares`), `emergency` (`GET /api/v1/emergency/contacts`), `home` (`GET /api/v1/home`), and extended `search`; updated `@arogdisha/contracts`, `@arogdisha/api-client`, and synthetic `seed-phase07-fixtures.ts`. |
| Phase 08 | Contributions, Reviews & R2 Uploads | `NOT_STARTED` | — |
| Phase 09 | Admin Moderation, Delegation & Audit APIs | `NOT_STARTED` | — |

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
