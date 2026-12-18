# Arogdisha Backend Development Plan

- **Status:** `PROPOSED`
- **Alignment:** Implements the backend track for Arogdisha while respecting `PROJECT_ROADMAP.md` Phase 08–10 gates (including the Phase 07 field/usability validation checkpoint before production release).

---

## Phase-Wise Implementation Roadmap

### Phase 01 — Backend Architecture & Repository Audit *(Current Phase)*
- **Objective:** Audit existing Arogdisha monorepo and `yourcr-backend` reference, define target monorepo boundaries, verify dependency compatibility, map healthcare domains, and document the plan.
- **Dependencies:** Existing Phase 04B frontend foundation.
- **Acceptance Criteria:** `ARCHITECTURE.md`, `REFERENCE_REPOSITORY_AUDIT.md`, `DEVELOPMENT_PLAN.md`, `DEVELOPMENT_PROGRESS.md` authored; `AGENTS.md` updated; baseline checks recorded.
- **Verification:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

### Phase 02 — Monorepo & `apps/api` Scaffold + Shared Contracts Alignment
- **Objective:** Scaffold `apps/api` (Hono + `OpenAPIHono` + Scalar + `wrangler.jsonc`), expand `@arogdisha/contracts` with shared Zod v4 DTOs/envelopes for all MVP healthcare domains, and add `@arogdisha/api-client` if needed by `apps/web` / `apps/admin`.
- **Dependencies:** Phase 01 approved by owner.
- **Required Dependencies:** `hono`, `@hono/zod-openapi@^1.0.0`, `@scalar/hono-api-reference`, `http-status-codes`, `wrangler`, `@cloudflare/workers-types`.
- **Acceptance Criteria:** `GET /`, `GET /api/v1/health`, `GET /openapi.json`, and `GET /reference` respond cleanly; `@arogdisha/contracts` passes strict typecheck and tests; zero circular or cross-app imports.
- **Verification:** `npm run typecheck`, `npm run lint`, `npm test`, `npx wrangler deploy --dry-run` (in `apps/api`).

### Phase 03 — Database Schema, Neon PostgreSQL & Hyperdrive Setup
- **Objective:** Define Drizzle PostgreSQL schemas (`upazilas`, `locations`, `healthcare_facilities`, `hospital_departments`, `doctors`, `doctor_chambers`, `medical_tests`, `test_prices`, `test_price_history`, `blood_bank_services`, `ambulance_services`, `pharmacies`, `contributions`, `staged_revisions`, `reviews`, `complaints`, `moderation_decisions`, `audit_events`, `emergency_contacts`, `files`), configure `drizzle-kit` migrations, and connect Neon + Hyperdrive.
- **Dependencies:** Phase 02 complete; Neon project & Hyperdrive binding provisioned.
- **Required Dependencies:** `drizzle-orm`, `drizzle-kit`, `pg` (`>=8.11.5`, or `postgres`), `dotenv`.
- **Acceptance Criteria:** Initial migration generates cleanly; `getDatabase(env)` connects via Hyperdrive (prod) and `DATABASE_URL` (local); `SELECT 1` passes on `/api/v1/health`; seed script populates Thakurgaon test fixtures safely.
- **Verification:** `npm run db:generate` (in `apps/api`), `npm run typecheck`, `npm test`.

### Phase 04 — Better Auth (Google OAuth) & Least-Privilege RBAC
- **Objective:** Configure Better Auth with Drizzle adapter, Google OAuth (`socialProviders.google`), `cf-connecting-ip`, role-escalation `databaseHooks`, `authMiddleware`, `requireRole(...)`, and Turnstile middleware.
- **Dependencies:** Phase 03 auth tables migrated; Google OAuth credentials configured.
- **Required Dependencies:** `better-auth`.
- **Acceptance Criteria:** Public `GET` routes remain accessible without login; protected write routes return `401` when unauthenticated; `403` enforced for `Verifier`/`Moderator`/`Admin` routes; client cannot self-assign elevated roles.
- **Verification:** Vitest RBAC & auth-guard tests via `app.request()`.

### Phase 05 — Public Healthcare Directory & Search APIs (MVP Read Surface)
- **Objective:** Implement `facilities` (hospitals, clinics/diagnostics, blood banks with service-fee-only rule), `doctors` (multi-chamber independent schedules), `diagnostics` (tests & price comparison with `null` for missing prices), `ambulances`, `pharmacies` (directory), `assistance` (emergency contacts & guides), and `search` (BN/EN).
- **Dependencies:** Phase 03 & Phase 04 complete.
- **Acceptance Criteria:** All public endpoints return only `PUBLISHED` records, include `source`, `lastVerifiedAt`, `isStale`, and optional `googleMapsUrl`, exclude PII/pending edits/complaints, and match `@arogdisha/contracts` schemas.
- **Verification:** Vitest contract & integration tests per module + OpenAPI schema validation.

### Phase 06 — Community Contributions, Reviews, Complaints & R2 Evidence Uploads
- **Objective:** Implement `contributions` (6 categories + staged revisions + edit/withdraw/resubmit), `reviews` (approved-only public averages), `complaints` (isolated restricted queue, never public), and R2 presigned URL uploads (`files`).
- **Dependencies:** Phase 04 & Phase 05 complete; R2 bucket provisioned.
- **Acceptance Criteria:** Live records remain untouched during `PENDING` contributions; review averages exclude `PENDING`/`REJECTED` reviews; `complaints` are inaccessible to public/non-assigned roles; R2 uploads use presigned URLs only.
- **Verification:** Vitest security, isolation, and Turnstile tests.

### Phase 07 — Admin Moderation, Verification, Delegation & Audit Log APIs
- **Objective:** Implement admin/moderator/verifier endpoints for verification decisions, staged revision approval/rejection, review redaction/publication, restricted complaint triage, scoped role delegation, and immutable `audit_events`.
- **Dependencies:** Phase 06 complete.
- **Acceptance Criteria:** Every publication, rejection, redaction, role change, and complaint access writes an `audit_events` row; `Verifier` access is scoped by assigned category/upazila; `apps/web` and `apps/admin` mock adapters can be swapped to `@arogdisha/api-client`.
- **Verification:** Full `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` across all workspaces.

### Phase 08 — Integration, QA, Security Audit & Pilot Readiness
- **Objective:** Connect `apps/web` and `apps/admin` to live `apps/api`, run end-to-end verification, security/healthcare-data audits, and Cloudflare staging deployment. (Deferred infra like KV rate-limiting, Queues, or Cron Triggers evaluated only if load/ops require them.)
- **Dependencies:** Phase 07 complete + Phase 07 field/usability validation checkpoint satisfied.
- **Acceptance Criteria:** All E2E, security, and healthcare-data checks pass; staging Worker & Neon/Hyperdrive verified.

