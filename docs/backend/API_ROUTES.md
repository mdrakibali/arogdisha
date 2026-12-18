# Arogdisha API Routes Registry

- **Prefix:** `/api/v1`
- **Documentation:** `/openapi.json` (OpenAPI 3.1.0), `/reference` (Scalar UI)

## 1. Implemented Endpoints (Phase 04–06)

| Method | Path | Access | DB | Purpose |
| --- | --- | --- | --- | --- |
| `GET` | `/health` | Public | No | Edge liveness probe |
| `GET` | `/api/v1/health` | Public | No | Versioned liveness probe |
| `GET` | `/api/v1/ready` | Public | Yes (`SELECT 1`) | Bounded readiness check |
| `ALL` | `/api/auth/*` | Public / Session | Yes | Better Auth Google OAuth, session, sign-out |
| `GET` | `/api/v1/me` | Authenticated | No (session) | Safe current user DTO + permissions |
| `PATCH` | `/api/v1/me` | Authenticated | Yes | Update display name (strict allowlist) |
| `DELETE` | `/api/v1/me` | Authenticated | Yes | Anonymize & deactivate own account |
| `GET` | `/api/v1/upazilas` | Public | Yes | List 5 Thakurgaon upazilas |
| `GET` | `/api/v1/specialties` | Public | Yes | List medical specialties |
| `GET` | `/api/v1/hospital` | Public | Yes | Thakurgaon 250-bed hospital profile (`published` only) |
| `GET` | `/api/v1/hospital/departments` | Public | Yes | Hospital departments |
| `GET` | `/api/v1/hospital/services` | Public | Yes | Hospital facility services |
| `GET` | `/api/v1/hospital/fees` | Public | Yes | Hospital government fees |
| `GET` | `/api/v1/hospital/doctors` | Public | Yes | Hospital-affiliated doctors (paginated) |
| `GET` | `/api/v1/hospital/contacts` | Public | Yes | Hospital & national emergency contacts |
| `GET` | `/api/v1/doctors` | Public | Yes | Paginated doctor directory (`upazila`, `specialty`, `facilityId`, `weekday`, `search`, `sort`) |
| `GET` | `/api/v1/doctors/:slug` | Public | Yes | Doctor profile with specialties & chambers (`published` only) |
| `GET` | `/api/v1/doctors/:id/chambers` | Public | Yes | Active chambers & schedule slots for doctor UUID |
| `GET` | `/api/v1/clinics` | Public | Yes | Paginated clinics & diagnostic centers (`upazila`, `search`, `sort`) |
| `GET` | `/api/v1/clinics/:slug` | Public | Yes | Clinic/diagnostic detail (`published` only) |
| `GET` | `/api/v1/clinics/:id/doctors` | Public | Yes | Published doctors practicing at clinic UUID |
| `GET` | `/api/v1/clinics/:id/chambers` | Public | Yes | Active chambers & slots at clinic UUID |
| `GET` | `/api/v1/clinics/:id/services` | Public | Yes | Services offered by clinic UUID |
| `GET` | `/api/v1/clinics/:id/tests` | Public | Yes | Diagnostic test prices at clinic UUID |
| `GET` | `/api/v1/tests` | Public | Yes | Paginated diagnostic test catalog (`category`, `upazila`, `search`, `sort`) |
| `GET` | `/api/v1/tests/:slug` | Public | Yes | Diagnostic test detail by slug |
| `GET` | `/api/v1/tests/:id/prices` | Public | Yes | Facility-wise test prices (`NULLS LAST` explicit ordering) |
| `GET` | `/api/v1/tests/:id/facilities` | Public | Yes | Published facilities offering test UUID with price |
| `GET` | `/api/v1/search` | Public | Yes | Cross-entity public search (`q`, `type`, `upazila`, `limit`) |
| `GET` | `/openapi.json` | Public | No | Generated OpenAPI 3.1 spec |
| `GET` | `/reference` | Public | No | Scalar interactive API docs |

## 2. Proposed Endpoints (Phases 07–08 — Not Yet Implemented)

| Domain | Planned Endpoints | Access / RBAC |
| --- | --- | --- |
| **Blood Banks, Pharmacies & Ambulances (Phase 07)** | `GET /api/v1/blood-banks`, `/pharmacies`, `/ambulances`, `/emergency-contacts` | Public (`published` only) |
| **Contributions (Phase 07)** | `POST /api/v1/contributions`, `GET/PATCH /api/v1/contributions/me/:id` | `User` (Google Auth) |
| **Reviews (Phase 07)** | `GET /api/v1/reviews`, `POST /api/v1/reviews` | Read: Public (`approved`); Write: `User` |
| **Storage (Phase 07)** | `POST /api/v1/files/upload` | Authenticated / Admin |
| **Admin & Moderation (Phase 08)** | `/api/v1/admin/*` (specialties, tests, hospitals, doctors, facilities, test-prices, submissions, reviews, verification, contributors, audit-log) | `Verifier` (scoped), `Moderator`, `Admin` |

