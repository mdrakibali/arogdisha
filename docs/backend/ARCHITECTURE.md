# Arogdisha Backend Architecture (`Phase 01 — Architecture & Audit`)

- **Status:** Original Phase 01 proposal, now largely implemented locally (see [ADR-0002](../adr/ADR-0002-backend-stack.md) and [DEVELOPMENT_PROGRESS.md](./DEVELOPMENT_PROGRESS.md)). **Complaints are removed from current scope**: wherever this proposal mentions `complaints`, there is no table, route or contract. The implemented envelopes are `{ success, message, data, meta?, timestamp }` and `{ error: { code, message, details? } }`; the bilingual `messageBn`/`messageEn` error shape below is an unimplemented proposal pending an owner decision (rule 06).
- **Target Runtime:** Cloudflare Workers (`apps/api`) with Hono, Drizzle ORM, Neon PostgreSQL, Cloudflare Hyperdrive, Better Auth, and Cloudflare R2.
- **Scope:** Thakurgaon district healthcare directory, price transparency, community contributions, approved-only reviews, restricted complaints, and admin moderation/verification.
- **Governance:** Must comply with root [AGENTS.md](../../AGENTS.md) and `.agents/rules/` (`00`–`19`).

---

## 1. Monorepo Architecture & Package Boundaries

Arogdisha uses **npm Workspaces** (`npm@11.16.0`, Node `>=24.0.0`) with existing **Turborepo** orchestration (`turbo.json`) and root `tsconfig.base.json`, `eslint.config.mjs`, `.prettierrc.json`, and `vitest.config.ts`. No new workspace orchestrator or microservice split is introduced.

### Target Directory Tree

```text
apps/
  web/                 Existing ViNext public website (@arogdisha/web)
  admin/               Existing ViNext admin & moderation portal (@arogdisha/admin)
  api/                 [NEW - Phase 02+] Hono Cloudflare Workers API (@arogdisha/api)
packages/
  contracts/           Existing shared Zod v4 schemas, DTOs, & API contracts (@arogdisha/contracts)
  api-client/          [NEW - Phase 02+, when needed] Typed HTTP client for web/admin (@arogdisha/api-client)
  utils/               Existing pure, runtime-neutral utilities (@arogdisha/utils)
  design-tokens/       Existing Tailwind v4 tokens & fonts (@arogdisha/design-tokens)
  ui/                  Existing shared shadcn/ui web primitives (@arogdisha/ui)
  mock-api/            Existing contract-validated mock adapter (@arogdisha/mock-api)
```

> **Note on `packages/contracts` vs `packages/shared`:** The repository already has `@arogdisha/contracts` and `@arogdisha/utils` with active consumers and Vitest suites. Rather than creating a redundant `packages/shared` package, `@arogdisha/contracts` remains the single source of truth for runtime-safe Zod v4 schemas, DTOs, enums, and API contracts, and `@arogdisha/utils` holds pure runtime-neutral helpers.

### Dependency Direction & Package Graph

```text
apps/web   ──▶ @arogdisha/api-client (when added), @arogdisha/contracts, @arogdisha/utils, @arogdisha/ui, @arogdisha/design-tokens, @arogdisha/mock-api
apps/admin ──▶ @arogdisha/api-client (when added), @arogdisha/contracts, @arogdisha/utils, @arogdisha/ui, @arogdisha/design-tokens, @arogdisha/mock-api
apps/api   ──▶ @arogdisha/contracts, @arogdisha/utils

@arogdisha/api-client ──▶ @arogdisha/contracts
@arogdisha/mock-api   ──▶ @arogdisha/contracts
@arogdisha/contracts  ──▶ zod (only; runtime-neutral)
@arogdisha/utils      ──▶ zero workspace dependencies (runtime-neutral)
```

**Strict Boundary Rules:**
1. **No circular dependencies.** `packages/*` must never import from `apps/*`.
2. **No app-to-app imports.** `apps/web` and `apps/admin` never import from `apps/api` (no Drizzle schemas, DB clients, Better Auth server config, or secrets).
3. **Public package exports only.** All workspace imports use explicit `package.json` `exports` fields (never relative deep imports into `src/`).
4. **Runtime neutrality:** `@arogdisha/contracts`, `@arogdisha/utils`, and `@arogdisha/api-client` must avoid Node-only (`node:*`) and DOM-only (`window`, `document`) APIs so they run identically in Cloudflare Workers and browsers.

---

## 2. Backend Module & Layered Architecture (`apps/api`)

`apps/api` is a **functional modular monolith** running on Cloudflare Workers. Classes are avoided for controllers, services, and repositories; pure functions and explicit dependency injection (`db`, `env`) are used instead.

### Internal `apps/api` Layout

```text
apps/api/
  package.json
  tsconfig.json
  wrangler.jsonc
  drizzle.config.ts
  drizzle/                    Generated SQL migrations & snapshots
  src/
    index.ts                  Worker entry (fetch), OpenAPIHono app, CORS, security headers, Scalar docs, Better Auth mount
    types/                    Env bindings, AppContext, Variables, ApiError/Response types
    db/
      index.ts                getDatabase(env) — Hyperdrive (prod) / direct DATABASE_URL (local)
      schema/                 Domain-split Drizzle pgTable definitions, enums, relations
    lib/
      auth.ts                 getAuth(env) — Better Auth + Drizzle adapter + Google OAuth + role guards
    middleware/
      auth.middleware.ts      Session verification + requireRole(...)
      defaultHook.ts          OpenAPI Zod validation error formatter
      errorHandler.middleware.ts Global error & Postgres constraint mapper
      requestLogger.middleware.ts Structured request logging (no PII)
      turnstile.middleware.ts Cloudflare Turnstile verification for public write endpoints
    routes/
      index.ts                Version router (/api -> /v1)
      v1/index.ts             Mounts all v1 domain routers + /health
    modules/
      <domain>/
        <domain>.routes.ts    @hono/zod-openapi createRoute() definitions + middleware
        <domain>.controller.ts Thin handlers wrapped in catchAsync, reading c.req.valid()
        <domain>.service.ts   Business logic, authorization/ownership checks, throws ApiError
        <domain>.repository.ts Pure Drizzle queries receiving (db, ...)
        <domain>.validation.ts API-specific validation when needed
        <domain>.interface.ts Domain-specific TypeScript interfaces
    utils/                    apiError.ts, apiResponse.ts, paginate.ts, r2.ts, audit.ts
  tests/                      Vitest unit, contract, RBAC, and integration tests
```

- Import shared schemas and their derived types directly from the public `@arogdisha/contracts` package. Keep API-specific validators with the route or in a validation module when they have substantial logic or multiple callers.
- Keep handwritten source files near 250 lines. Split by behavior or use case when a file grows.
- **API Versioning:** All REST endpoints mount under `/api/v1/*`. Future breaking changes mount under `/api/v2/*`.
- **OpenAPI & Scalar:** `@hono/zod-openapi` (`^1.x`, Zod v4 native) generates `/openapi.json` dynamically; `@scalar/hono-api-reference` serves interactive docs at `/reference`.
- **Response & Error Convention:** Aligns with `@arogdisha/contracts` `ApiErrorResponseSchema` (`{ error: { code, messageBn, messageEn, details? } }`) for errors and `{ success, data, meta?, timestamp }` for success envelopes.

---

## 3. Technology Stack & Verified Compatibility

| Component | Recommended Version | Purpose & Compatibility Rationale |
| --- | --- | --- |
| **Hono** | `^4.7.x` | Edge-native HTTP router and middleware framework for Cloudflare Workers. |
| **@hono/zod-openapi** | `^1.0.0` (1.x line) | **Critical:** Arogdisha already uses `zod: ^4.1.12`. `@hono/zod-openapi` v1.x natively targets Zod v4 (unlike `0.19.x` in the reference repo which required Zod v3). |
| **@scalar/hono-api-reference** | `^0.12.x`+ (Zod v4 compatible) | Serves interactive OpenAPI 3.1 documentation at `/reference`. |
| **Zod** | `^4.1.12` (existing) | Single validation library across frontend, `@arogdisha/contracts`, and `apps/api`. |
| **Cloudflare Workers & Wrangler** | `wrangler: ^4.x`, `compatibility_date >= 2024-09-23`, `nodejs_compat` | Required for TCP socket support (Hyperdrive/Postgres) and `node:crypto` in Better Auth. |
| **Neon PostgreSQL** | Managed Serverless Postgres | Primary relational database with branching for dev/staging/prod. |
| **Cloudflare Hyperdrive** | Worker binding `HYPERDRIVE` | Edge connection pooling and query caching in production; local dev uses direct `DATABASE_URL`. |
| **Drizzle ORM & Drizzle Kit** | `drizzle-orm: ^0.45.x`, `drizzle-kit: ^0.31.x`, `pg: >=8.11.5` | Type-safe SQL queries and migrations. `pg >= 8.11.5` (or `postgres`) with `nodejs_compat` is officially supported by Hyperdrive. |
| **Better Auth** | `^1.1.x`+ (verify latest 1.x at Phase 02) | Google OAuth (`socialProviders.google`), Drizzle PostgreSQL adapter, `cf-connecting-ip` support, role-escalation `databaseHooks`. |
| **Vitest** | `^5.1.2` (existing root) | Reuse root Vitest v5 across all workspaces including `apps/api`. |
| **Cloudflare R2** | Worker binding `R2_BUCKET` | Evidence/image uploads via **presigned URLs** (zero in-memory buffering in Workers). |

### Deferred Infrastructure (Not Provisioned in MVP Phase 02)
- **Cloudflare KV:** Deferred until rate-limiting/caching load justifies it (can use in-memory/Upstash or Cloudflare WAF rate limiting initially, adding KV when needed).
- **Cloudflare Queues:** Deferred until async background processing (e.g., bulk verification notifications, scheduled report exports) is required.
- **Cloudflare Cron Triggers:** Deferred until automated staleness (`isStale`) flagging or periodic audit aggregation is implemented.

---

## 4. Healthcare Domain Model & MVP Mapping

### Frontend-to-Backend Feature Mapping

| Frontend Area (`apps/web` & `apps/admin`) | Backend Domain Module | Auth / Visibility | Release Scope |
| --- | --- | --- | --- |
| `/hospitals`, `/hospital-guide` | `facilities` (`hospital`, `departments`, `hospital_guides`) | Public `GET` (Published only) | MVP (R1.0) |
| `/doctors`, `/doctors/[slug]` | `doctors` (`doctors`, `doctor_chambers`, `specialties`) | Public `GET` (Published only); independent chambers | MVP (R1.0) |
| `/clinics`, `/clinics/[slug]` | `facilities` (`clinic_diagnostic`, `facility_services`) | Public `GET` (Published only) | MVP (R1.0) |
| `/test-prices`, `/test-prices/[slug]` | `diagnostics` (`medical_tests`, `test_prices`, `price_history`) | Public `GET`; `null` for missing prices | MVP (R1.0) |
| `/blood-banks`, `/blood-banks/[slug]` | `facilities` (`blood_bank`, `transfusion_services`) | Public `GET`; service fees only (**no blood sales**) | MVP (R1.0) |
| `/ambulances`, `/ambulances/[slug]` | `ambulances` (`ambulance_services`) | Public `GET` (Published only) | MVP (R1.0) |
| `/pharmacies`, `/pharmacies/[slug]` | `pharmacies` (`pharmacies`, `medicines`, `medicine_prices`) | Public `GET`; Pharmacy MVP, Medicine prices R1.5 | R1.0 / R1.5 |
| `/emergency`, `/help`, `/transparency` | `assistance` (`emergency_contacts`, `public_guides`) | Public `GET` | MVP (R1.0) |
| `/search` | `search` (cross-domain BN/EN query) | Public `GET` (Published only) | MVP (R1.0) |
| `/contribute/*`, `/corrections`, `/account/contributions` | `contributions` (`contributions`, `staged_revisions`) | Google Auth (`User`) to write/track own | MVP (R1.0) |
| Doctor/Clinic/Blood-bank reviews, `/account/reviews` | `reviews` (`reviews`, `rating_aggregates`) | Public `GET` (Approved only); Auth `POST` (`PENDING`) | MVP (R1.0) |
| Complaint submission (facility/broker/overcharge) | `complaints` (`complaints` — **separate restricted table**) | Auth `POST`; **never public** (`Moderator`/`Admin` only) | MVP (R1.0) |
| `/login`, `/account`, `/account/settings` | `auth` & `users` (Better Auth Google OAuth, profile) | Authenticated `User` | MVP (R1.0) |
| `apps/admin/*` (verification, submissions, reviews, contributors, audit-log) | `moderation` & `admin` (`moderation_decisions`, `audit_events`, `delegations`) | RBAC (`Verifier`, `Moderator`, `Admin`) | MVP (R1.0) |

### Proposed PostgreSQL Domain Groups
1. **Identity & Delegation:** `users`, `sessions`, `accounts`, `verifications`, `role_delegations` (scoped by category/upazila).
2. **Geography:** `upazilas` (Thakurgaon Sadar, Pirganj, Ranisankail, Baliadangi, Haripur), `locations` (address + optional `google_maps_url`).
3. **Facilities & Services:** `healthcare_facilities` (shared parent with `facility_type`), `hospital_departments`, `facility_services`, `blood_bank_services`, `ambulance_services`.
4. **Doctors & Chambers:** `doctors` (with `bmdc_registration`), `specialties`, `doctor_chambers` (independent schedule, fee, contact, `last_verified_at`, `source`).
5. **Diagnostics & Pharmacies:** `medical_tests`, `test_prices`, `test_price_history`, `pharmacies`, `medicines` (R1.5), `medicine_prices` (R1.5).
6. **Community, Moderation & Audit:** `contributions`, `staged_revisions`, `reviews` (approved-only aggregates), `complaints` (isolated restricted queue), `moderation_decisions`, `audit_events` (append-only).
7. **Storage & Citizen Assistance:** `files` (R2 object metadata for evidence/images), `emergency_contacts`.

---

## 5. Security, Privacy & Healthcare Governance Controls

- **Public Access Without Login:** All published healthcare directories, prices, schedules, guides, and emergency contacts remain accessible to `Guest` visitors without authentication.
- **No Sensitive Health Data:** Strictly **no** patient medical records, prescriptions, NID numbers, or diagnostic reports are collected or stored.
- **Protected Reporter Identity:** `contributions` and `complaints` store `submitted_by_user_id` internally; public endpoints strip all reporter PII, internal notes, `PENDING` records, and `complaints`.
- **Least-Privilege RBAC & Anti-Escalation:** Roles (`USER`, `TRUSTED_CONTRIBUTOR`, `VERIFIER`, `MODERATOR`, `ADMIN`) are enforced server-side via `requireRole(...)`. Better Auth `databaseHooks` reject/strip any client-supplied `role` escalation on registration or profile update.
- **Input Validation & Anti-Bot:** All inputs are validated via Zod v4 schemas (`@hono/zod-openapi` + `defaultHook`). Public write endpoints use Cloudflare Turnstile (`verifyTurnstile`).
- **Environment Variable Ownership:**
  - `apps/api`: `DATABASE_URL` (local/migrations only), `HYPERDRIVE` (binding), `R2_BUCKET` (binding), `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `TURNSTILE_SECRET_KEY`, `APP_ENV`, `CORS_ALLOWED_ORIGINS`.
  - `apps/web` & `apps/admin`: Only `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. Never any DB URLs or auth secrets.

---

## 6. Testing, Build & Deployment Strategy

- **Unit & Contract Tests (`Vitest`):** Test Zod schemas, pure service logic, RBAC guards, and OpenAPI spec generation without requiring live Neon connections.
- **Integration Tests:** Use `app.request()` against Hono routes with mocked or test-branch Neon DB; verify `401`/`403` boundaries, approved-only review averages, and `complaints` non-exposure.
- **Build & Typecheck:** `tsc --noEmit` (strict, zero `any`) and `wrangler deploy --dry-run` in `apps/api`.
- **Deployment:** `apps/api` deploys to Cloudflare Workers via `wrangler deploy`; `apps/web` and `apps/admin` deploy separately as ViNext apps.

