# Arogdisha API Routes Registry

- **Prefix:** `/api/v1`
- **Documentation:** `/openapi.json` (OpenAPI 3.1.0), `/reference` (Scalar UI)

## 1. Implemented Endpoints (Phase 04)

| Method | Path | Access | DB | Purpose |
| --- | --- | --- | --- | --- |
| `GET` | `/health` | Public | No | Edge liveness probe |
| `GET` | `/api/v1/health` | Public | No | Versioned liveness probe |
| `GET` | `/api/v1/ready` | Public | Yes (`SELECT 1`) | Bounded readiness check |
| `GET` | `/openapi.json` | Public | No | Generated OpenAPI 3.1 spec |
| `GET` | `/reference` | Public | No | Scalar interactive API docs |

## 2. Proposed Endpoints (Phases 05–08 — Not Yet Implemented)

| Domain | Planned Endpoints | Access / RBAC |
| --- | --- | --- |
| **Auth (Phase 05)** | `/api/auth/*` (Better Auth Google OAuth, session, sign-out) | Public / Authenticated |
| **Catalog (Phase 06)** | `GET /api/v1/catalog/upazilas`, `/specialties`, `/tests` | Public |
| **Facilities (Phase 06)** | `GET /api/v1/facilities`, `/facilities/:slug`, `/hospitals/:slug/guide` | Public (`PUBLISHED` only) |
| **Doctors (Phase 06)** | `GET /api/v1/doctors`, `/doctors/:slug` | Public (`PUBLISHED` only) |
| **Diagnostics (Phase 06)** | `GET /api/v1/test-prices`, `/test-prices/:testSlug` | Public (`PUBLISHED` only) |
| **Ambulances & Help (Phase 06)** | `GET /api/v1/ambulances`, `/emergency-contacts`, `/search` | Public |
| **Contributions (Phase 07)** | `POST /api/v1/contributions`, `GET/PATCH /api/v1/contributions/me/:id` | `User` (Google Auth) |
| **Reviews (Phase 07)** | `GET /api/v1/reviews`, `POST /api/v1/reviews` | Read: Public (`APPROVED`); Write: `User` |
| **Storage (Phase 07)** | `POST /api/v1/files/upload` | Authenticated / Admin |
| **Admin & Moderation (Phase 08)** | `/api/v1/admin/*` (specialties, tests, hospitals, doctors, facilities, test-prices, submissions, reviews, verification, contributors, audit-log) | `Verifier` (scoped), `Moderator`, `Admin` |

