# Arogdisha Backend Development Progress

## Status Legend
- `NOT_STARTED` — Work has not begun.
- `IN_PROGRESS` — Work is actively underway.
- `IN_REVIEW` — Deliverables complete locally; awaiting owner approval.
- `COMPLETED` — Verified and approved.

---

## Current Phase
- **Active Phase:** `Phase 03 — Database Architecture & Persistence` (`COMPLETED` locally — Ready for Phase 04)

---

## Phase Tracker

| Phase | Title | Status | Notes |
| --- | --- | --- | --- |
| Phase 01 | Backend Architecture & Repository Audit | `COMPLETED` | Existing repo & `yourcr-backend` audited; architecture docs authored. |
| Phase 02 | Monorepo & `apps/api` Scaffold + Contracts | `COMPLETED` | `apps/api` (Hono + Wrangler + OpenAPI + Scalar + Bangla error envelope + R2/Turnstile/utils) & `@arogdisha/contracts` verified locally. |
| Phase 03 | Database Schema, Neon & Hyperdrive Setup | `COMPLETED` *(Local)* | 31 MVP Drizzle tables implemented (Bangla-first un-suffixed columns, `hospital_visitor_steps` added, `complaints` removed), initial SQL migration (`0000_perpetual_preak.sql`) generated & checked, request-scoped `pg` factory & dev seed script implemented, `@arogdisha/contracts` expanded with mutable DTOs & Bangla `ApiErrorResponseSchema`, and `apps/admin` catalog routes (`/hospitals`, `/specialties`, `/medical-tests`) added. External DB migration deferred until Neon `DATABASE_URL` is provided. |
| Phase 04 | Better Auth (Google OAuth) & RBAC | `NOT_STARTED` | Ready for Phase 04 prompt. |
| Phase 05 | Public Healthcare Directory & Search APIs | `NOT_STARTED` | — |
| Phase 06 | Contributions, Reviews & R2 Uploads | `NOT_STARTED` | — |
| Phase 07 | Admin Moderation, Delegation & Audit APIs | `NOT_STARTED` | — |
| Phase 08 | Integration, QA, Security Audit & Pilot | `NOT_STARTED` | — |
