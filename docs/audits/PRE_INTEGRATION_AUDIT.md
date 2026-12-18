# Arogdisha — Pre-Integration Audit, Hardening & Readiness Report

- **Date:** 2026-12-18
- **Branch:** `chore/pre-integration-audit` (created from `develop` at `fac8466`; **nothing committed, pushed or merged**)
- **Scope:** Final audit before the Web/Admin → API integration phase. No frontend-to-backend integration was started and the mock-data layer was not touched beyond the items listed in the fix register.
- **Method:** Baseline verification, five parallel read-only audits (Web coverage, Admin coverage, backend security/business logic, database, rules/skills/agents + source compliance), implementation of confirmed fixes, an independent read-only review of the code changes, and a final uncached verification run. Raw evidence from every audit is embedded in Appendices A–F.
- **Source of truth:** the repository. `docs/backend/*` and the earlier mapping tables were treated as claims to verify, not facts.

---

## 1. Executive Summary

**Final status: `CONDITIONALLY_READY`** (see [Section 23](#23-final-integration-readiness-decision)).

The repository is in a consistent, buildable and well-tested state, and the **read side of the API is ready to be integrated now**: public directory reads, search, session/`/me`, the owner-scoped review and contribution reads, and the Admin list/detail/moderation reads. Several **write flows are not integration-ready**, for reasons that are product/contract decisions rather than missing plumbing (contribution payload shape, approval of new-record proposals, review author display). The deployment configuration is **not production-safe yet** (shared Hyperdrive/R2 ids across environments, no rate limiting, no CI, nothing run against a real PostgreSQL).

| Area | Result |
|---|---|
| Baseline (before changes) | format, lint, typecheck, test, build all **PASS**; API 94 tests. No pre-existing failures. |
| Final verification (after changes) | See [Section 21](#21-test-lint-type-check-and-build-results): all 5 repository checks **PASS** with turbo cache bypassed (0 cached tasks), plus `db:check` PASS. |
| API coverage matrix | Web SECURITY_ISSUE 6, MISSING 14, CONTRACT_MISMATCH 21, PARTIAL 30, READY 25, NOT_REQUIRED 8 (total 104). Admin SECURITY_ISSUE 2, MISSING 32, CONTRACT_MISMATCH 25, PARTIAL 30, READY 23, NOT_REQUIRED 8 (total 120). (Baseline statuses as audited, before the fixes in Section 18.) |
| Findings | No P0. Confirmed findings across the audits: backend/security P1 5, P2 11, P3 14; database P1 5, P2 11, P3 13; source-compliance P1 4, P2 11, P3 11; Web coverage P1 7, P2 16, P3 3; Admin coverage P1 10, P2 13, P3 6. Independent review of the new code: P2 3, P3 10, none above P2. |
| Fixed in this phase | 20 register entries (Section 19): public chamber data exposure, fail-closed auth environment, API-client query bugs, 12 missing Admin endpoints, typed Admin lists with filters, `/me` delegations, Google Maps link policy, LIKE wildcard escaping, seed guard, production-safe web sign-in/API URL, accessibility names, complaint remnants, rules/skills/agent/ADR/doc corrections. |
| New automated tests | API +64 (94 → 158), contracts +3 (8 → 11), api-client +9 (4 → 13). |
| Not fixed (owner decision, infra, or integration work) | Section 22. The ones that gate integration are summarised in Section 23. |

**Things you should know first**

1. **Complaints:** your brief lists a complaints module, but the repository records that the **owner removed it** (`docs/backend/ER_DIAGRAM.md`, `docs/backend/API_ROUTES.md`; two API tests assert there is no complaints route). I followed the repository: no complaints API, table or page exists, and I did not re-add one. I removed dead links and UI copy that still pointed at it.
2. **No database was available.** There is no PostgreSQL, pglite or Docker on this machine, so migrations were verified **statically** (the Drizzle schema was loaded and diffed against the latest snapshot: all 32 tables match) but **never applied**. For that reason I did **not** ship any new migration. The recommended migration set is specified in Section 9 for you to apply and test in an isolated database.
3. **Subagent configuration is not natively discoverable in Claude Code.** Only `AGENTS.md` (via the `CLAUDE.md` import) is auto-loaded here. `.agents/rules`, `.agents/skills` and `.agents/agents` must be read explicitly. This is now stated in `.agents/README.md`. I used generic subagents for the audits and kept the implementation and review roles separate (implementation agents and a distinct read-only reviewer).
4. **Pharmacy sample data needs your confirmation.** `apps/web/mocks/pharmacy.mock.ts` presents phone and licence numbers as sourced from DGDA/Social Bangla. I cannot verify them from the repository and did not change them (finding V-04, Appendix E).

---

## 2. Project Architecture Overview

| Layer | Implementation (verified in the repository) |
|---|---|
| Monorepo | npm workspaces (`apps/*`, `packages/*`), Turborepo, Node ≥ 24, `npm@11.16.0`, strict TypeScript, ESLint 10, Prettier, Vitest |
| `apps/web` | ViNext (Vite + React 19 RSC, Next-compatible routing), Tailwind v4, shadcn `base-nova` primitives from `@arogdisha/ui`; Bengali `Baloo Da 2`; **37 page routes**, all on mock data |
| `apps/admin` | ViNext, same stack; **35 page routes**, all on mock data (server actions only validate and simulate a delay) |
| `apps/api` | Hono + `@hono/zod-openapi` on Cloudflare Workers; Drizzle ORM (32 tables, 3 migrations) on PostgreSQL via Hyperdrive; Better Auth 1.7 Google OAuth (cookie, signed bearer, short-lived ES256 JWT); R2 uploads; OpenAPI at `/openapi.json`, Scalar at `/reference` |
| `packages/contracts` | Zod schemas, constants and types shared by API and frontends (single source of API types) |
| `packages/api-client` | Typed fetch client + Better Auth client; **not yet used by Web/Admin pages** (only `getSafeRedirectPath` and the auth client are imported) |
| `packages/mock-api`, `ui`, `design-tokens`, `utils` | Mock fixtures validated against contracts; shadcn primitives; Tailwind tokens; helpers |
| Infrastructure | `wrangler.jsonc` with default/staging/production blocks; Cloudflare deploy configs for Web/Admin; **no CI** (`.github/` was deliberately removed in commit `4e703dd`) |
| Product scope | Thakurgaon only; web + admin first (Android deferred); directory, price transparency, approved-only reviews, staged community contributions, moderation, audit; blood banks publish fees only; external Google Maps links only; no complaints module |

Dependency direction is clean: no app-to-app imports, no web/admin imports of Drizzle/pg/Hono/`apps/api` internals, no deep `src/` imports across workspaces (verified by grep in the compliance audit).

---

## 3. Baseline Verification Results

Run on `develop`-derived branch with a clean working tree, before any change:

| Check | Command | Result |
|---|---|---|
| Format | `npm run format:check` | PASS |
| Lint | `npm run lint` | PASS (8 tasks) |
| Typecheck | `npm run typecheck` | PASS (8 tasks + root config) |
| Tests | `npm test` | PASS: API 17 files / 94 tests, contracts 8, api-client 4, ui 5, utils 3, mock-api 1 |
| Build | `npm run build` | PASS (Web and Admin ViNext builds, API Wrangler dry-run). Wrangler warns that no `--env` was specified for the dry run |

Pre-existing failures: **none**. Pre-existing warnings: the Wrangler multi-environment warning; ViNext `INEFFECTIVE_DYNAMIC_IMPORT` notices; `npm audit --omit=dev` reports 8 moderate advisories, all transitive in dev/frontend tooling (drizzle-kit/esbuild, vinext/satori, fflate), none in the API runtime path. Some turbo tasks in the baseline were served from cache; the **final** run uses `--force`.

---

## 4. Rules Audit

**Method:** every rule file (`00`–`17`) was read against the repository (Appendix E §1–2). Coverage of the requested areas:

| Area | Before | After this phase |
|---|---|---|
| Backend architecture | Missing (rule 00/17 even forbade a backend) | **New** `18-backend-architecture.md` |
| Database design & migrations | Missing | **New** `19-database-migrations.md` |
| Frontend / Admin architecture | Present (01, 08, 09, 16), stale phase wording | Updated (01 rewritten to the real layout) |
| API development & contracts | Present (06) but contradicted the implemented envelope | 06 now documents the implemented envelope and records the bilingual/`{items,page}` shape as an **open owner decision** |
| Authentication & authorization | Generic (07) | 07 extended with Better Auth/session topology, suspended users, author PII |
| Security & privacy, validation, error handling | Present (04, 07, 11) | Updated; complaints text replaced with a removal note |
| Testing | Present (14), no backend/DB guidance, claimed CI | 14 states no CI exists and that mocked-`pg` tests do not prove constraints/transactions |
| Naming, imports, dependency, git, documentation | Present (02, 10, 12, 15) | Minor factual updates |
| Performance, production readiness | No dedicated rule | Covered by 18/19 + new `release-readiness` skill (no separate rule: avoids duplication) |

**Defects found and corrected within the permitted scope:** ~60 stale/contradictory statements in ~25 files (backend "must not exist", "Phase 04A/04B", CI that does not exist, complaints, `Hind Siliguri` vs the implemented `Baloo Da 2`, `00`–`17` index references). **Left for the owner** (outside my edit scope or need a decision): `docs/02-requirements/*` and `docs/03-design/*` still say Hind Siliguri (NFR-022 and five design docs) and mention complaint reporting (`REQ-RISK-011`); the root `DEVELOPMENT_PROGRESS.md` was updated in this phase (Section 20), the older phase numbering collision between the root roadmap and the backend tracker is explained in `PROJECT_ROADMAP.md`.

---

## 5. Skills Audit

| Skill | Purpose / fit for this project | Verdict |
|---|---|---|
| `figma-to-arogdisha` | Figma → UI translation | Appropriate |
| `frontend-design`, `shadcn`, `vercel-react-best-practices`, `web-perf`, `codebase-design` | Third-party reused skills (upstream licence files present only for some; noted in Appendix E) | Appropriate; no change |
| `api-contracts` | Contract design/validation | Updated for the implemented envelope |
| `security-audit`, `accessibility-audit` | Audits | `security-audit` updated (complaints text) |
| `healthcare-data-verification`, `content-moderation` | Domain rules | `content-moderation` updated (complaints removed) |
| `git-commit`, `caveman`, `caveman-review` | Workflow/tone | Appropriate |
| **`backend-api-development`** | New: Hono module checklist | **Created** |
| **`database-migrations`** | New: Drizzle schema + migration workflow | **Created** |
| **`release-readiness`** | New: integration and deployment readiness checklists tied to this repo's commands | **Created** (one skill instead of two to avoid duplication) |

Not created, deliberately: testing and code-review skills (covered by rule 14 and the `reviewer` agent), UI/UX review (covered by `ui-ux` + `accessibility-audit`).

---

## 6. Agents & Subagents Audit

| Role requested | Existing | Action |
|---|---|---|
| Architecture | `architect` (read-only) | Updated for backend rules |
| Backend development | none | **Created** `backend-engineer` (writes only `apps/api`, `packages/contracts`, `packages/api-client`) |
| Frontend / Admin development | `ui-ux` (scoped UI writes) | Sufficient |
| Database engineering | none | Covered by `backend-engineer` + rule 19 + skill (no separate agent) |
| API contract review | `reviewer` | Extended with an API-contract-drift step |
| Security review | `security-reviewer` | Updated |
| Code review | `reviewer` | Updated (rules `00`–`19`) |
| QA/testing | `verifier` | Extended (exact commands, doc-sync) |
| UI/UX review | `ui-ux` + `accessibility-audit` | Sufficient |
| Documentation | none | Doc-sync checklist added to `verifier` (no separate agent) |

**Honest capability statement:** these files live in `.agents/agents/` and carry `model: flash_lite` (Antigravity-specific). They are **not** auto-discovered by Claude Code, and because they declare no `tools:` list, "read-only" is advisory prose only. This is recorded in `.agents/README.md`. In this audit I ran the roles through generic subagents, with separate implementation and review agents.

---

## 7. Source Code Compliance Audit

Full register: Appendix E §5 (26 entries, V-01…V-26) and Appendix F. Summary:

| Check | Result |
|---|---|
| App-to-app imports; server-only imports in clients; deep `src/` imports | **0** (clean) |
| `dangerouslySetInnerHTML`, `@ts-ignore`, hex/rgb colours in components, `<img>` without alt, clickable divs | **0** |
| `any` | 3 lines in seed files (eslint-disabled) |
| Files > 250 lines | 18 at audit time (2 vendor shadcn files). New code: all new `src` files ≤ 246 lines; `ambulances.service.ts` is 266 (was 255) and two new test files are over 250. Registered as accepted exceptions pending a split |
| Web/Admin use of `@arogdisha/contracts` | **Only 2 files** import it; 16 local domain type files in Web and a 272-line `admin.type.ts` duplicate contract concepts (5 identical export names, e.g. `ContributionStatus` with a different union). **P1 for integration (V-01)** |
| Tests in Web/Admin | **None** (no `test` script; 12 Zod schemas and 5 server actions untested) (V-02) |
| Fake client-side auth | `apps/web/lib/demo-auth.ts` (7 components) next to the real Better Auth client (V-03). Mitigated in this phase: the demo fallback no longer runs in production builds; the rest is integration work |
| Admin route guard | **None** on any of the 35 Admin pages (Admin F-01) |
| Target size 44px | `Button` `sm`/`icon-sm` are 36px (35 + 4 usages): design-system decision, not changed |

---

## 8. Backend Architecture Audit

Detail: Appendix C and F. Verified: routes → controller → service → repository layering is followed by the public modules; the admin modules use inline route handlers with services (consistent with existing admin code); no circular imports found; request-scoped DB connection per request with `finally` close; centralised error handler without stack traces; structured logger with request ids; strict body limit; CORS allowlist without wildcard; secure headers.

Confirmed OK (with evidence in Appendix C): cookie + bearer mixing rejected; signed bearer or 300-second ES256 JWT with session recheck; suspension deletes sessions and is rechecked per request; cookie writes require a trusted `Origin`; callback allowlist uses parsed origins; `PATCH /me` is name-only; role/status/delegation changes are admin-only, block self-change, protect the last admin under an advisory lock and audit in the same transaction; moderation uses `FOR UPDATE` + version compare-and-swap, blocks self-moderation and applies + audits in one transaction; ratings count `APPROVED` only; no map/ETA/distance fields; multi-chamber model is independent; uploads check magic bytes/size and use random keys.

Defects fixed here: F-01 chamber exposure, F-07 (environment detection), wildcard escaping, mutation responses returning raw rows. Remaining backend items are in Section 22.

---

## 9. Database Audit

Full inventory and findings: Appendix D. **Verdict: structurally sound, `CONDITIONALLY_READY`.**

- **Schema ↔ migration consistency: confirmed.** All 32 Drizzle tables were loaded in a script and diffed against `0002_snapshot.json`: tables, columns, types, NOT NULL, indexes, checks, FK names/actions, partial-index predicates and enums all match; the journal/`prevId` chain is consistent. All 12 DB enums equal the `@arogdisha/contracts` enums. Migrations 0000–0002 are additive (no `DROP`, no data-losing statement).
- **Not verified:** anything that requires a running PostgreSQL (migration apply, constraint enforcement, partial uniques, advisory locks, `FOR UPDATE`, rollback atomicity). All DB tests mock `pg.Client.query`.
- **Table count:** docs said 31; code has 32 (`jwks` added by Better Auth). Docs corrected.
- **Recommended additive migration set (not shipped, because it cannot be tested here)** — to apply in an isolated database first, then run the new Postgres integration tests listed in Appendix D §4:
  1. `DB-06` test-price uniqueness `(facility_id, test_id, method, unit)` instead of `(facility_id, test_id)` (today a second method silently overwrites the first and logs a fake price change).
  2. `DB-07` unique partial index for one active review per `(author_user_id, target_type, target_id)` + index on `author_user_id`; `DB-08` slot uniqueness per chamber/weekday/start.
  3. `DB-12` `emergency_contacts` lifecycle columns (publication, verification, `deleted_at`, timestamps, version) and a natural unique key.
  4. `DB-13` CHECK constraints for `contributions.target_entity_type`, `role_delegations.delegated_role/category_scope`, `moderation_decisions.decision`; indexes on unindexed FK columns and moderation queue sorts; `pg_trgm` index if search volume warrants.
  5. Revoke `UPDATE/DELETE` on `audit_events` and `moderation_decisions` from the application role (append-only by privilege, not convention).
- **Coverage gaps against current UI scope (need an owner scope decision):** `moderation_decisions` is write-only (contributors never see why a revision was requested: DB-01); no admin write path for hospital departments/fees/visitor steps, blood-bank service fees, facility services (DB-02); `last_verified_at`/source never written for chambers, hospital fees and blood-bank services so they always display as stale (DB-03); UI fields with no column (blood-bank subtype, fee unit/basis, price effective date, gallery, doctor source URL, primary-hospital flag: DB-15).
- **Performance (Appendix D §2):** pagination with a capped limit exists on list endpoints; dashboard and home run 13 and 10 queries serially on one client; `ILIKE '%q%'` has no trigram index; several FK/queue-sort columns unindexed. None is a blocker at Thakurgaon volume; all are listed as P2/P3.

---

## 10. Web Screen Inventory and Audit

37 page routes plus shell (`layout`, `error`, `not-found`). Per-route roll-up of the **baseline** matrix (Section 12):

| Route / screen | Actions audited | Worst status | Status counts |
|---|---|---|---|
| global `app/layout`, `not-found`, `error` | 1 | `NOT_REQUIRED` | NOT_REQUIRED 1 |
| `/` Home | 8 | `PARTIAL` | PARTIAL 2, READY 5, NOT_REQUIRED 1 |
| `/search` | 4 | `CONTRACT_MISMATCH` | CONTRACT_MISMATCH 2, PARTIAL 2 |
| `/hospitals` | 4 | `PARTIAL` | PARTIAL 2, READY 1, NOT_REQUIRED 1 |
| `/hospital-guide` | 1 | `NOT_REQUIRED` | NOT_REQUIRED 1 |
| `/doctors` | 9 | `MISSING` | MISSING 3, CONTRACT_MISMATCH 1, PARTIAL 2, READY 3 |
| `/doctors/[slug]` | 6 | `CONTRACT_MISMATCH` | CONTRACT_MISMATCH 2, PARTIAL 1, READY 3 |
| `/clinics` | 6 | `MISSING` | MISSING 3, CONTRACT_MISMATCH 1, PARTIAL 1, READY 1 |
| `/clinics/[slug]` | 5 | `CONTRACT_MISMATCH` | CONTRACT_MISMATCH 1, PARTIAL 2, READY 2 |
| `/blood-banks` | 4 | `MISSING` | MISSING 1, PARTIAL 2, READY 1 |
| `/blood-banks/[slug]` | 5 | `MISSING` | MISSING 1, CONTRACT_MISMATCH 1, PARTIAL 2, READY 1 |
| `/pharmacies` | 4 | `MISSING` | MISSING 1, CONTRACT_MISMATCH 1, PARTIAL 1, READY 1 |
| `/pharmacies/[slug]` | 1 | `READY` | READY 1 |
| `/ambulances` | 4 | `CONTRACT_MISMATCH` | CONTRACT_MISMATCH 1, PARTIAL 1, READY 2 |
| `/ambulances/[slug]` | 2 | `PARTIAL` | PARTIAL 1, READY 1 |
| `/test-prices` | 2 | `PARTIAL` | PARTIAL 1, READY 1 |
| `/test-prices/[slug]` | 4 | `PARTIAL` | PARTIAL 4 |
| `/emergency` | 1 | `NOT_REQUIRED` | NOT_REQUIRED 1 |
| `/corrections` | 5 | `SECURITY_ISSUE` | SECURITY_ISSUE 1, MISSING 1, CONTRACT_MISMATCH 2, PARTIAL 1 |
| `/contribute` hub | 1 | `NOT_REQUIRED` | NOT_REQUIRED 1 |
| `/contribute/doctor` | 2 | `MISSING` | MISSING 1, CONTRACT_MISMATCH 1 |
| `/contribute/clinic` | 2 | `MISSING` | MISSING 1, CONTRACT_MISMATCH 1 |
| `/contribute/blood-bank` | 1 | `CONTRACT_MISMATCH` | CONTRACT_MISMATCH 1 |
| `/contribute/pharmacy` | 1 | `CONTRACT_MISMATCH` | CONTRACT_MISMATCH 1 |
| `/contribute/ambulance` | 1 | `CONTRACT_MISMATCH` | CONTRACT_MISMATCH 1 |
| `/contribute/*` | 3 | `SECURITY_ISSUE` | SECURITY_ISSUE 1, MISSING 1, CONTRACT_MISMATCH 1 |
| `/login` | 3 | `SECURITY_ISSUE` | SECURITY_ISSUE 1, READY 2 |
| navbar (all pages) | 1 | `SECURITY_ISSUE` | SECURITY_ISSUE 1 |
| `/account` | 3 | `SECURITY_ISSUE` | SECURITY_ISSUE 1, CONTRACT_MISMATCH 1, PARTIAL 1 |
| `/account/reviews` | 2 | `CONTRACT_MISMATCH` | CONTRACT_MISMATCH 1, PARTIAL 1 |
| `/account/contributions` | 4 | `CONTRACT_MISMATCH` | CONTRACT_MISMATCH 1, PARTIAL 3 |
| `/account/settings` | 2 | `SECURITY_ISSUE` | SECURITY_ISSUE 1, MISSING 1 |
| `/help` | 1 | `NOT_REQUIRED` | NOT_REQUIRED 1 |
| `/about`, `/faq`, `/how-it-works`, `/medical-disclaimer`, `/privacy`, `/terms`, `/transparency` | 1 | `NOT_REQUIRED` | NOT_REQUIRED 1 |

**State coverage:** there is no `loading.tsx` anywhere; four detail pages (clinics, blood banks, ambulances, test-prices) return a soft 404 with HTTP 200; no page shows pagination UI; no page checks for a session or handles 401/403. `/account*` pages render a demo identity for anonymous visitors. Filters offered by the UI that the API does not support are itemised in Appendix A (doctors: multi-specialty, "other upazila", sort by specialty; clinics: service category, price, verified; blood banks: subtype; pharmacies: hours/phone filters and a missing `haripur` area). The review and the five contribute forms do not map to `POST /reviews` / `POST /contributions` (Appendix A F-01, F-02, F-04). These are integration-phase adapter tasks, several gated by the decisions in Section 23.

---

## 11. Admin Screen Inventory and Audit

35 page routes plus shell. Per-route roll-up of the **baseline** matrix:

| Route / screen | Actions audited | Worst status | Status counts |
|---|---|---|---|
| `/login` | 3 | `PARTIAL` | PARTIAL 1, READY 2 |
| all pages (shell) | 1 | `SECURITY_ISSUE` | SECURITY_ISSUE 1 |
| all pages | 1 | `PARTIAL` | PARTIAL 1 |
| `/forbidden` | 1 | `NOT_REQUIRED` | NOT_REQUIRED 1 |
| `error.tsx`, `not-found.tsx` | 1 | `NOT_REQUIRED` | NOT_REQUIRED 1 |
| `/profile` | 4 | `MISSING` | MISSING 1, PARTIAL 1, READY 1, NOT_REQUIRED 1 |
| `/profile` + nav | 1 | `PARTIAL` | PARTIAL 1 |
| `/` | 5 | `MISSING` | MISSING 3, PARTIAL 1, NOT_REQUIRED 1 |
| `/hospitals` `/clinics` `/blood-banks` | 1 | `PARTIAL` | PARTIAL 1 |
| same | 25 | `MISSING` | MISSING 9, CONTRACT_MISMATCH 5, PARTIAL 9, READY 1, NOT_REQUIRED 1 |
| `/hospitals/new` `/clinics/new` `/blood-banks/new` | 1 | `CONTRACT_MISMATCH` | CONTRACT_MISMATCH 1 |
| `/hospitals/[id]` `/clinics/[id]` `/blood-banks/[id]` | 1 | `MISSING` | MISSING 1 |
| `/clinics/[id]` `/blood-banks/[id]` `/hospitals/[id]` | 1 | `CONTRACT_MISMATCH` | CONTRACT_MISMATCH 1 |
| `/clinics/[id]` | 1 | `PARTIAL` | PARTIAL 1 |
| `/blood-banks/[id]` | 1 | `MISSING` | MISSING 1 |
| `/hospitals/[id]` `/hospitals/new` | 1 | `MISSING` | MISSING 1 |
| `/pharmacies-ambulances` | 2 | `MISSING` | MISSING 1, PARTIAL 1 |
| `/pharmacies-ambulances/new` | 1 | `CONTRACT_MISMATCH` | CONTRACT_MISMATCH 1 |
| `/pharmacies-ambulances/[id]` | 1 | `MISSING` | MISSING 1 |
| `/doctors` | 5 | `MISSING` | MISSING 3, PARTIAL 2 |
| `/doctors/new` | 5 | `CONTRACT_MISMATCH` | CONTRACT_MISMATCH 4, READY 1 |
| `/doctors/[slug]` | 6 | `MISSING` | MISSING 3, PARTIAL 2, READY 1 |
| `/specialties` | 2 | `READY` | READY 1, NOT_REQUIRED 1 |
| `/specialties/new` | 1 | `CONTRACT_MISMATCH` | CONTRACT_MISMATCH 1 |
| `/specialties/[id]` | 1 | `MISSING` | MISSING 1 |
| `/medical-tests` | 1 | `READY` | READY 1 |
| `/medical-tests/new` | 1 | `CONTRACT_MISMATCH` | CONTRACT_MISMATCH 1 |
| `/medical-tests/[id]` | 1 | `MISSING` | MISSING 1 |
| `/test-prices` | 4 | `MISSING` | MISSING 2, READY 2 |
| `/test-prices/[id]` | 2 | `READY` | READY 2 |
| `/test-prices/new` `/[id]` | 1 | `CONTRACT_MISMATCH` | CONTRACT_MISMATCH 1 |
| `/test-prices/*` | 1 | `READY` | READY 1 |
| `/submissions` | 4 | `MISSING` | MISSING 1, CONTRACT_MISMATCH 2, PARTIAL 1 |
| `/submissions/[id]` | 6 | `CONTRACT_MISMATCH` | CONTRACT_MISMATCH 1, PARTIAL 2, READY 3 |
| `/reviews` | 3 | `CONTRACT_MISMATCH` | CONTRACT_MISMATCH 1, PARTIAL 1, READY 1 |
| `/reviews/[id]` | 4 | `MISSING` | MISSING 1, CONTRACT_MISMATCH 1, READY 2 |
| `/verification` | 6 | `MISSING` | MISSING 2, CONTRACT_MISMATCH 1, PARTIAL 2, NOT_REQUIRED 1 |
| `/audit-log` | 3 | `CONTRACT_MISMATCH` | CONTRACT_MISMATCH 1, PARTIAL 2 |
| `/contributors` | 7 | `CONTRACT_MISMATCH` | CONTRACT_MISMATCH 3, PARTIAL 1, READY 3 |
| any form with `ImageUploadDropzone` | 1 | `READY` | READY 1 |
| any | 1 | `SECURITY_ISSUE` | SECURITY_ISSUE 1 |
| (no screen) | 1 | `NOT_REQUIRED` | NOT_REQUIRED 1 |

Every Admin page is 100% mock today (`actions/admin.action.ts` validates, then waits on a timer). There is no route guard, session bootstrap, role-filtered navigation or real sign-out (Admin F-01). Local types diverge from contracts in several places (status vocabulary `blocked`, account types, UI-only fields; field-by-field comparisons in Appendix B). Admin pages needing UI states for integration are listed in Appendix B (c).

---

## 12. Complete API Coverage Matrix

Statuses are those established by the audit **before** the fixes in Section 18. Rows closed by this phase are listed in the delta table that follows the matrices. Legend: `READY`, `MISSING`, `PARTIAL`, `CONTRACT_MISMATCH`, `SECURITY_ISSUE`, `NOT_REQUIRED`. `*` = the backend operation exists but its response is typed `z.unknown()`.

### 12.1 Web (SECURITY_ISSUE 6, MISSING 14, CONTRACT_MISMATCH 21, PARTIAL 30, READY 25, NOT_REQUIRED 8 (total 104))

| Application | Page/Screen | User Action | Required API | Existing API | Authentication | Authorization | Status | Evidence (file:line) |
|---|---|---|---|---|---|---|---|---|
| Web | global `app/layout`, `not-found`, `error` | render shell, 404, runtime error | none | n/a | Anon | n/a | NOT_REQUIRED | `apps/web/app/not-found.tsx`, `apps/web/app/error.tsx:1-30` (no `loading.tsx` anywhere: `find app -name loading.tsx` empty) |
| Web | `/` Home | hero search submit (GET form to `/search?q=`) | `GET /search` via /search page | `GET /api/v1/search` | Anon | public | READY | `components/home/hero-search-section.tsx:27-55` |
| Web | `/` Home | quick links `/test-prices?q=CBC`, `?q=X-ray` | `GET /tests?q=` | `GET /api/v1/tests?q=` | Anon | public | PARTIAL | link in `hero-search-section.tsx:61-72`; target page ignores `q`: `app/(main)/test-prices/page.tsx:12-14` (no searchParams), `components/tests/test-directory-client.tsx:16-18` |
| Web | `/` Home | hospital highlight card | `GET /hospital` | `GET /api/v1/hospital` | Anon | public | READY | `components/home/hospital-highlight-section.tsx`, `mocks/home.mock.ts:78-90`; `hospital.routes.ts:21-30` |
| Web | `/` Home | doctor preview cards | `GET /doctors?limit=3` | `GET /api/v1/doctors` | Anon | public | PARTIAL | list item has no chamber/rating/upazila (`doctor.validator.ts:119-133`), see F-09 |
| Web | `/` Home | diagnostic center previews, price preview rows | `GET /clinics?limit=3`, `GET /clinics/{id}/tests` | both exist | Anon | public | READY | `mocks/home-directory.mock.ts`, `mocks/home.mock.ts:93-101`; `clinics.routes.ts:26-39,102-115` (2 calls; price is string `"450.00"` not number, F-14) |
| Web | `/` Home | blood bank previews | `GET /blood-banks?limit=3` | exists | Anon | public | READY | `mocks/home.mock.ts:103-119`; `blood-banks.routes.ts:23-36` |
| Web | `/` Home | counts / featured emergency contacts (not shown today) | `GET /home` | `GET /api/v1/home` | Anon | public | READY | `home.routes.ts:10-18`, contracts `directory.validator.ts` `HomeSummarySchema` |
| Web | `/` Home | emergency cards, FAQ, trust, CTA, visitor-guide links | none (static) | `GET /emergency/contacts` optional | Anon | public | NOT_REQUIRED | `mocks/home.mock.ts:150-230` |
| Web | `/search` | submit free-text query | `GET /search?q=` (q required, 1..100) | `GET /api/v1/search` | Anon | public | CONTRACT_MISMATCH | UI shows all items on empty q (`components/search/global-search-client.tsx:33-55`); API returns 400 for empty q (`search.validation.ts:8-12`); no `search` alias (see api-client F-07) |
| Web | `/search` | category tabs (`diagnostic`,`blood-bank`,`test`,...) | `type` = `clinic_diagnostic`,`blood_bank`,... | `type` enum snake_case | Anon | public | CONTRACT_MISMATCH | `types/search.type.ts:1-8` vs `search.validation.ts:13-24` |
| Web | `/search` | area dropdown (`all`,`sadar`,...) | `upazila` slug, omit when `all` | `upazila` | Anon | public | PARTIAL | web param is `area` (`app/(main)/search/page.tsx:14-19`); `all` is not a valid slug |
| Web | `/search` | open a result | build href from `entityType`+`slug` | API returns no href | Anon | public | PARTIAL | `contracts directory.validator.ts SearchResultItemSchema`; mock stores `href` (`mocks/search.mock.ts`); also API has `ambulance`,`emergency` types with no UI tab |
| Web | `/hospitals` | view profile, registry facts | `GET /hospital` | exists (`HospitalDetailSchema`) | Anon | public | PARTIAL | no bed count / building-floor fields in schema or DB: `mocks/hospital.mock.ts:19-31,100-110`, `components/hospitals/hospital-visitor-guide-section.tsx:64`; `grep -i bed db/schema/*` empty |
| Web | `/hospitals` | fees table, visitor steps, contacts | `GET /hospital/fees`, `/hospital` (visitorSteps), `/hospital/contacts` | all exist | Anon | public | READY | `hospital.routes.ts:60-100`; fee fields map (`feeBdt` string nullable) |
| Web | `/hospitals` | section nav item "অভিযোগ ও অভিজ্ঞতা" -> `#feedback` | none | n/a | Anon | n/a | NOT_REQUIRED | `mocks/hospital.mock.ts:39` (label stale: section is now "তথ্য সংশোধন ও উৎস", F-22) |
| Web | `/hospitals` | "সংশোধনের অনুরোধ" link | see `/corrections` | see below | Session | any user | PARTIAL | `components/hospitals/hospital-feedback-section.tsx:45-52` |
| Web | `/hospital-guide` | read static guide | none (optional `GET /hospital`, `/hospital/contacts`) | exists | Anon | public | NOT_REQUIRED | `mocks/hospital-guide.mock.ts` |
| Web | `/doctors` | search box | `GET /doctors?q=` (name/degrees/workplace ILIKE) | exists | Anon | public | READY | `doctors.repository.ts:42-52`; UI client-side haystack also matches specialty/chamber (`doctor-directory-client.tsx:44-47`) |
| Web | `/doctors` | upazila dropdown | `upazila` slug (matches active chamber upazila) | exists | Anon | public | READY | `doctors.repository.ts:75-86`; `mocks/doctor.mock.ts:36-43` |
| Web | `/doctors` | specialty checkboxes (multi) | `specialty` slug, single value | exists, single only | Anon | public | PARTIAL | multi-select (`doctor-directory-client.tsx:22-25,65`) vs single `specialty` (`doctors.validation.ts:9`); hard-coded options incl. `ophthalmology`,`surgery` not seeded (seed has medicine, gynecology, pediatrics, cardiology, orthopedics: `db/seed.ts:49-53`) |
| Web | `/doctors` | area checkbox "অন্যান্য উপজেলা" | none (needs NOT-sadar or multi-upazila) | not supported | Anon | public | MISSING | `mocks/doctor.mock.ts:24-27`, `doctor-directory-client.tsx:70-74` |
| Web | `/doctors` | info filters: চেম্বারের তথ্য / প্রকাশিত সময়সূচি / যাচাইকৃত | `hasChamber`, `hasSchedule`, `verificationStatus` filters | none (only `day`, `facilityId`) | Anon | public | MISSING | `doctor-directory-client.tsx:77-91`; summary has `verificationStatus` but no chamber/slot flags |
| Web | `/doctors` | sort: name | `sort=name` | exists | Anon | public | READY | `doctors.validation.ts:13` |
| Web | `/doctors` | sort: "বিভাগ অনুযায়ী" (`specialty`) | `sort=specialty` | allowed `name\|createdAt` only; unknown value -> 400 `অবৈধ সর্টিং ফিল্ড` | Anon | public | CONTRACT_MISMATCH | `types/doctor.type.ts:12-15`, `mocks/doctor.mock.ts:47-50`, `utils/query.ts:13-24` |
| Web | `/doctors` | rating text per card, chamber name, area, initials | per-doctor rating + primary chamber in list | list item lacks them; ratings only via `GET /reviews/summary` (1 call/doctor) | Anon | public | MISSING | `types/doctor.type.ts:25-31` vs `doctor.validator.ts:119-133` |
| Web | `/doctors` | pagination | `page`,`limit<=100`, `meta.hasMore` | exists | Anon | public | PARTIAL | UI renders full array, no pager (`doctor-directory-results.tsx`); default limit 20 |
| Web | `/doctors/[slug]` | view profile | `GET /doctors/{slug}` | exists, 404 `ডাক্তারের তথ্য...` | Anon | public | PARTIAL | field map in F-09: `registrationNumber`->`bmdcRegistration`, `specialty`->`specialties[]`, `isVerifiedProfile`->`verificationStatus==='VERIFIED'`, image never returned (`imageUrl` in schema but not selected, `doctors.repository.ts:143-155`); invalid slug returns 400 not 404 (`common.validator.ts:8-16`) |
| Web | `/doctors/[slug]` | chambers & weekly schedule | `GET /doctors/{slug}` (chambers) or `/doctors/{id}/chambers` | exists | Anon | public | READY | `doctor.validator.ts:75-117`; UI `days`/`hours`/`visitFee` strings must be derived from `slots[]` (weekday enum UPPER, `HH:MM`) and `visitFeeBdt` string |
| Web | `/doctors/[slug]` | read approved reviews | `GET /reviews?targetType=doctor&targetId=` | exists | Anon | public | CONTRACT_MISMATCH | UI item `{authorName, visitContext:string, createdAtLabel}` (`types/review.type.ts:2-9`) vs `{id,authorName,rating,visitContext|null,comment,publishedAt ISO}` (`common.validator.ts:55-64`); embedded `DoctorDetail.approvedReviews` has NO authorName (`doctor.validator.ts:73-82`) so use the reviews endpoint |
| Web | `/doctors/[slug]` | rating summary bars | `GET /reviews/summary?targetType&targetId` | exists | Anon | public | READY | `reviews.routes.ts:66-75`; `RatingSummarySchema` has averageRating nullable + distribution "1".."5" (UI currently recomputes from list: `components/shared/public-reviews-section.tsx:21-38`) |
| Web | `/doctors/[slug]` | submit review (rating, authorName, visitContext, comment) | `POST /reviews` `{targetType,targetId,rating,visitContext?,comment 10..1000}` strict | exists | Session | any ACTIVE user; 1 review per user+target (409) | CONTRACT_MISMATCH | F-01. `actions/review.action.ts:9-28` is a stub; `validators/review.validator.ts:3-18`; `ReviewSubmissionSchema` strict (`community.validator.ts:32-48`) |
| Web | `/doctors/[slug]` | 404 for unknown slug | `notFound()` on API 404 (and 400) | API 404/400 | Anon | public | READY | `app/(main)/doctors/[slug]/page.tsx:34-36` (pattern is correct; keep) |
| Web | `/clinics` | search / upazila dropdown | `q`, `upazila` | exists | Anon | public | READY | `clinics.validation.ts:4-9` |
| Web | `/clinics` | area checkbox (sadar, pirganj, other-upazila) | multi-upazila | single `upazila` only | Anon | public | PARTIAL | `mocks/clinic.mock.ts:21-25`, `clinic-directory-client.tsx:72-79` |
| Web | `/clinics` | category checkboxes (x-ray, ultrasound, pathology, blood) | `service=`/`testCategory=` filter | none; services exposed only per facility via `/clinics/{id}/services` | Anon | public | MISSING | `mocks/clinic.mock.ts:14-19`, `clinic-directory-client.tsx:84-88` |
| Web | `/clinics` | info filters (প্রকাশিত মূল্য, যাচাইকৃত) | `hasPublishedPrice`, `verificationStatus` | none | Anon | public | MISSING | `clinic-directory-client.tsx:91-98` |
| Web | `/clinics` | sort name / area | `sort`,`order` | clinics query has NO sort (fixed order) | Anon | public | MISSING | `mocks/clinic.mock.ts:42-45` vs `clinics.validation.ts` |
| Web | `/clinics` | card fields: image, category (`diagnostic\|clinic`), `serviceKeys`, `isSample` | list item | list item has name, upazila, dghsCode, phone, verification, source, mapsUrl only | Anon | public | CONTRACT_MISMATCH | `types/clinic.type.ts:16-30` vs `directory.validator.ts:58-79`; no category/image/service fields |
| Web | `/clinics/[slug]` | view detail | `GET /clinics/{slug}` | exists | Anon | public | PARTIAL | web uses mock `id` as the slug (`app/(main)/clinics/[slug]/page.tsx:17-19,29`, `lib/correction-lookup.ts:57-62`); real slug is `slug`; `generateStaticParams` is built from mocks and must go (F-23) |
| Web | `/clinics/[slug]` | published test prices table | `GET /clinics/{id}/tests` | exists | Anon | public | READY | `ClinicTestPriceItemSchema` (`directory.validator.ts:129-144`); `priceBdt` is string, UI type is `number\|null` (`types/clinic.type.ts:46-53`) |
| Web | `/clinics/[slug]` | doctors at clinic (UI is static placeholder) | `GET /clinics/{id}/doctors`, `/chambers` | exists | Anon | public | READY | `components/clinics/profile/clinic-doctors-section.tsx` (static text) |
| Web | `/clinics/[slug]` | read / submit reviews | `GET /reviews?targetType=clinic_diagnostic`, `POST /reviews` | exists | Anon / Session | any user | CONTRACT_MISMATCH | same as doctor reviews; `targetType` value is `clinic_diagnostic`, targetId = facility id (F-01) |
| Web | `/clinics/[slug]` | not-found state | 404 page | API 404 / 400 | Anon | public | PARTIAL | renders inline "প্রতিষ্ঠানটি পাওয়া যায়নি" with HTTP 200 (soft 404): `app/(main)/clinics/[slug]/page.tsx:33-49` (F-23) |
| Web | `/blood-banks` | search / upazila | `q`,`upazila` | exists | Anon | public | READY | `blood-banks.validation.ts:4-9` |
| Web | `/blood-banks` | type checkbox (রক্ত পরিসঞ্চালন কেন্দ্র / ব্লাড ব্যাংক) | facility subtype | no subtype column: only `facility_type=blood_bank` | Anon | public | MISSING | `mocks/blood-bank.mock.ts:24-27`, `blood-bank-directory-client.tsx:75-77`; `db/schema/enums.ts:21-26` |
| Web | `/blood-banks` | area checkbox "অন্যান্য উপজেলা" | multi-upazila | single | Anon | public | PARTIAL | `blood-bank-directory-client.tsx:64-72` |
| Web | `/blood-banks` | rating text on card | `GET /reviews/summary` per bank | exists (N+1) | Anon | public | PARTIAL | `types/blood-bank.type.ts:23` `ratingText`; list item has no rating |
| Web | `/blood-banks/[slug]` | view detail, contact, hours | `GET /blood-banks/{slug}` | exists | Anon | public | PARTIAL | `contactInfo` single string vs `phonePrimary/phoneSecondary/email`; `registrationNote` etc. derived (`PublicFacilityDetailSchema` `directory.validator.ts:81-108`) |
| Web | `/blood-banks/[slug]` | service fee table (no blood sales) | `GET /blood-banks/{id}/fees`, `/services` | exists | Anon | public | READY | `blood-banks.routes.ts:54-85`; `serviceFeeBdt` string; BR no-sale respected by contract |
| Web | `/blood-banks/[slug]` | "terms and conditions" list | none | no field | Anon | public | MISSING | `types/blood-bank.type.ts:41` `termsAndConditions`; static text in `mocks/blood-bank.mock.ts:50-55` (keep static or add content field, P3) |
| Web | `/blood-banks/[slug]` | read / submit reviews | `GET /reviews?targetType=blood_bank`, `POST /reviews` | exists | Anon / Session | any user | CONTRACT_MISMATCH | F-01; `app/(main)/blood-banks/[slug]/page.tsx:78-82` |
| Web | `/blood-banks/[slug]` | not-found state | 404 page | API 404 | Anon | public | PARTIAL | soft 404 inline, `page.tsx:44-62` |
| Web | `/pharmacies` | search / upazila | `q`,`upazila` | exists | Anon | public | READY | `pharmacies.validation.ts:4-9` |
| Web | `/pharmacies` | area options | all 5 upazilas | exists | Anon | public | PARTIAL | web options omit `haripur` and `PharmacyArea` type excludes it (`mocks/pharmacy.mock.ts:3-9`, `types/pharmacy.type.ts:1`) |
| Web | `/pharmacies` | info filters (hours published / phone published) | none | list has `phonePrimary`, no hours | Anon | public | MISSING | `components/pharmacies/pharmacy-directory-client.tsx:52-57`; hours only in detail |
| Web | `/pharmacies` | card shows address + licenseNo | list item | list item has no address, no licenseNo (has `dghsCode`, `phonePrimary`) | Anon | public | CONTRACT_MISMATCH | `components/pharmacies/pharmacy-directory-card.tsx:26-29` vs `directory.validator.ts:58-79` |
| Web | `/pharmacies/[slug]` | view detail | `GET /pharmacies/{slug}` | exists | Anon | public | READY | `licenseNo`, `openingHours`, `sourceName/Url`, `lastVerifiedAt`; correct `notFound()` at `page.tsx:37-39` |
| Web | `/ambulances` | search / upazila | `q`,`upazila` | exists | Anon | public | READY | `ambulances.validation.ts:4-13` |
| Web | `/ambulances` | info filters (contact, fare, vehicle type published) | derive or filter | no `hasFare`; `vehicleType`/`coverageArea` text filters exist | Anon | public | PARTIAL | `components/ambulances/ambulance-directory-client.tsx:73-81`; client-side over one page only |
| Web | `/ambulances` | sort / vehicle type | `sort=name\|fare\|verified`, `vehicleType` | exists | Anon | public | READY | API supports; no UI today; no endpoint lists distinct vehicle types |
| Web | `/ambulances` | mock list includes hospital + national 999 pseudo-entries | not ambulance records | DB models only ambulance services; 999/hospital phone live in `/emergency/contacts` and `/hospital/contacts` | Anon | public | CONTRACT_MISMATCH | `mocks/ambulance.mock.ts:24-67` |
| Web | `/ambulances/[slug]` | view detail + fares | `GET /ambulances/{slug}`, `/ambulances/{id}/fares` | exists | Anon | public | READY | `AmbulanceSummarySchema`, `AmbulanceFareItemSchema` (`directory.validator.ts:209-241`); `publishedFareBdt` string, UI expects display text |
| Web | `/ambulances/[slug]` | not-found state | 404 page | API 404 | Anon | public | PARTIAL | soft 404 inline `page.tsx:34-53` |
| Web | `/test-prices` | list catalog grouped by category | `GET /tests?limit=100` (or 3 calls by `category`) | exists | Anon | public | PARTIAL | API paginated default 20; UI groups all (`components/tests/test-directory-client.tsx:22-43`); UI has `fullName`,`keywords` which API lacks (`MedicalTestCatalogItemSchema` has `name`,`shortName`) |
| Web | `/test-prices` | search + area | `q`, `upazila` | exists | Anon | public | READY | `tests.validation.ts:4-12`; `q` matches name/shortName only (no Bengali keywords) |
| Web | `/test-prices/[slug]` | price comparison table | `GET /tests/{slug}` then `GET /tests/{id}/prices` | exists | Anon | public | PARTIAL | 2 calls (slug->id); row `upazila` is the display NAME (`tests.service.ts:174`) while UI filters on `areaKey` slug (`types/test.type.ts:30-37`); status label maps from `verificationStatus` |
| Web | `/test-prices/[slug]` | area filter / "published only" / sort | `upazila`, `sort=price\|facility`; published-only is client-side | partly | Anon | public | PARTIAL | `components/tests/test-price-comparison-client.tsx:23-37`; no server `hasPrice` filter |
| Web | `/test-prices/[slug]` | correction link | needs price-row id | not in link | Session | any user | PARTIAL | `components/tests/test-price-table.tsx:131-137` passes only test slug+name; row `id` (`TestPriceComparisonRowSchema.id`) is the only valid `test_price` target (F-04) |
| Web | `/test-prices/[slug]` | not-found state | 404 page | API 404 | Anon | public | PARTIAL | soft 404 inline `page.tsx:34-53` |
| Web | `/emergency` | national numbers + local links (static) | `GET /emergency/contacts` optional | exists | Anon | public | NOT_REQUIRED | `constants/pages.constant.ts:3-28`; backend data (`EmergencyContactItemSchema`) is available if desired |
| Web | `/corrections` | open from entity page (`?type=&slug=&name=`) -> resolve target | `GET /{doctors,clinics,blood-banks,pharmacies,ambulances}/{slug}` (+`GET /hospital`) to get UUID+current values | all exist | Anon (lookup) | public | PARTIAL | `lib/correction-lookup.ts:29-160` reads mocks; clinic lookup uses mock id as slug (`:57-62`); hospital hard-codes slug `thakurgaon-general-hospital` (`:39`) |
| Web | `/corrections` | quick form: free-text target name, field, suggested value, source | `POST /contributions` `{category:"correction", targetEntityType, targetEntityId(UUID), sourceNote<=300, proposedPayload{allowlisted keys}}` | exists | Session | any ACTIVE user | CONTRACT_MISMATCH | F-04. `validators/correction.validator.ts:3-22`, `actions/correction.action.ts:23-74` (350ms fake delay), field keys `fee\|phone\|schedule\|address\|services\|other` (`constants/correction.constant.ts`) not in allowlist (`contributions.validation.ts:33-64`) |
| Web | `/corrections` | "full edit" tab: edit several fields at once | same | exists | Session | any ACTIVE user | CONTRACT_MISMATCH | `components/corrections/correction-full-edit-form.tsx:36-66` builds diffs locally; submit is local state only; field keys `edit_fee` etc. |
| Web | `/corrections` | proof images (up to 5) | user-scoped upload endpoint | none (only admin upload) | Session | any user | MISSING | `components/corrections/correction-form.tsx:253-262`, `correction-full-edit-form.tsx:156-162`; `admin-files.routes.ts:37-45` |
| Web | `/corrections` | sign-in required to submit | redirect to `/login?next=` on 401 | 401 `লগইন প্রয়োজন।` | Session | any user | SECURITY_ISSUE | no auth check anywhere in forms: `grep authClient/useSession` only in login card; F-08 |
| Web | `/contribute` hub | choose category | none | n/a | Anon | n/a | NOT_REQUIRED | `mocks/contribute.mock.ts:5-45` |
| Web | `/contribute/doctor` | submit new doctor | `POST /contributions` `{category:"doctor", proposedPayload}` | exists | Session | any ACTIVE user | CONTRACT_MISMATCH | F-02. form `doctorName, bmdcNumber, specialty, degrees, designation, photoFile, sourceText, consent` (`validators/contribute.validator.ts:15-23`) vs allowlist `fullName, bmdcRegistration, specialties[], degrees, workplace` |
| Web | `/contribute/doctor` | multiple chambers (facility, weekdays, start/end, serial phone, fee, note, photos) | structured chamber objects | payload values may only be string/number/bool/null/string[] (`community.validator.ts:92-98`); no chamber-array field | Session | any user | MISSING | `components/contribute/doctor-chamber-list-fields.tsx:58-293`; facility select uses fake slugs (`mocks/contribute.mock.ts:78-83`) |
| Web | `/contribute/clinic` | submit new clinic/diagnostic | `POST /contributions` `{category:"clinic"}` | exists | Session | any user | CONTRACT_MISMATCH | `facilityContributeSchema` (`contribute.validator.ts:25-35`): `serviceType`, `contactAndHours` (merged field), `licenseNumber`, `upazila`, `mapsUrl` -> need `licenseNo`, `upazilaSlug`, `googleMapsUrl`, split `phonePrimary` / `openingHours`; `serviceType` has no allowlist key |
| Web | `/contribute/clinic` | per-service fee list (name, fee, unit, note) | array of objects | not representable in flat payload | Session | any user | MISSING | `components/contribute/service-fee-list-fields.tsx`, `clinic-contribute-form.tsx:27,64` |
| Web | `/contribute/blood-bank` | submit new blood bank + service fees | `POST /contributions` `{category:"blood_bank"}` | exists | Session | any user | CONTRACT_MISMATCH | category id `blood-bank` must be sent as `blood_bank` (`common.validator.ts:16-23`); same field issues; `serviceType` options `transfusion-center\|blood-bank` have no backend meaning |
| Web | `/contribute/pharmacy` | submit new pharmacy | `POST /contributions` `{category:"pharmacy"}` | exists | Session | any user | CONTRACT_MISMATCH | `pharmacyContributeSchema` (`contribute.validator.ts:37-40`): `dgdaLicense`->`licenseNo`, `weeklyHours`->`openingHours`; `serviceType` unmapped |
| Web | `/contribute/ambulance` | submit new ambulance | `POST /contributions` `{category:"ambulance"}` | exists | Session | any user | CONTRACT_MISMATCH | `ambulanceContributeSchema` (`:42-45`): `coverageArea` ok; `publishedFareOrContact` merged field vs `publishedFareBdt` + `phonePrimary`; no `vehicleType` field though allowlisted |
| Web | `/contribute/*` | photo/logo uploads (`photoFile`,`logoFile`,`photos`) | user upload endpoint | none | Session | any user | MISSING | `components/contribute/facility-base-fields.tsx:120-135`, `doctor-contribute-form.tsx:111-118` |
| Web | `/contribute/*` | approval of a NEW-entity submission (no target) | admin approve must create the record | `applyContributionRevision` throws 409 when `targetEntityId` is null | Session (submit) / Admin | MODERATOR+ | CONTRACT_MISMATCH | F-03. `contribution-approval.service.ts:59-63` |
| Web | `/contribute/*` | sign-in required to submit | 401 -> `/login?next=` | `requireAuth` | Session | any user | SECURITY_ISSUE | no gating, F-08. server-side stub `lib/contribute-action.ts:10-38` |
| Web | `/login` | "Google দিয়ে প্রবেশ করুন" | `POST /api/auth/sign-in/social {provider:"google", callbackURL}` | Better Auth Google, callback URL validated against trusted origins | Anon | n/a | SECURITY_ISSUE | works against config (`login-card-client.tsx:33-37`, `auth.ts:60-82`) BUT `catch { signInDemoUser(); router.push("/account") }` at `:43-46` fakes a login on any thrown error (F-05) |
| Web | `/login` | read current session | `GET /api/auth/get-session` | exists | Cookie | n/a | READY | `authClient.useSession()` `login-card-client.tsx:19`; `lib/auth-client.ts:1-5`; `packages/api-client/src/auth-client.ts:3-11` (`credentials:"include"`) |
| Web | `/login` | "লগ আউট" | `POST /api/auth/sign-out` | exists | Cookie | n/a | READY | login card only: `login-card-client.tsx:50-58` (also clears demo user) |
| Web | navbar (all pages) | show user menu / logout | `GET /api/auth/get-session`, `POST /api/auth/sign-out` | exist | Cookie | n/a | SECURITY_ISSUE | navbar reads only the localStorage demo user (`components/shared/public-navbar.tsx:44,51-55`, `hooks/use-demo-auth.ts`); real Google login would still render "লগইন"; logout never revokes the server session (F-06) |
| Web | `/account` | view name/email | `GET /me` | exists | Session | own profile | PARTIAL | UI shows `DEMO_ACCOUNT_USER` when no demo user (`components/account/account-profile-client.tsx:37-40`); `MeUserDto` = `{id,name,email,image?,role,status,permissions,createdAt}` |
| Web | `/account` | edit display name | `PATCH /me {name 2..80}` strict | exists | Session | `profile:update` (all roles) | CONTRACT_MISMATCH | form field `displayName` (`validators/account.validator.ts:3-8`) vs `name`; no max 80; action is a stub `actions/account.action.ts:9-27` that writes localStorage demo user (`account-profile-client.tsx:24-31`) |
| Web | `/account` | unauthenticated visit | redirect to `/login?next=` | 401 | Session | n/a | SECURITY_ISSUE | no guard; shows demo identity to anonymous users (F-08) |
| Web | `/account/reviews` | list my reviews + status tabs | `GET /me/reviews?status&page&limit` | exists | Session | own | CONTRACT_MISMATCH | F-17. UI `AccountReviewItem {targetName, status:"pending\|completed", statusLabel, dateLabel}` (`types/account.type.ts:19-28`) vs API `{id,targetType,targetId,rating,visitContext,comment,status:PENDING\|APPROVED\|REJECTED,createdAt,updatedAt,publishedAt}` (`community.validator.ts:66-79`): no target name; tab handler checks `"published"` but tab id is `"completed"` (`account-reviews-client.tsx:42` vs `:13-17`) so that tab can never activate |
| Web | `/account/reviews` | edit / delete my review | `PATCH /reviews/{id}`, `DELETE /reviews/{id}` | exist (ownership enforced in service) | Session | owner (403/404 otherwise) | PARTIAL | API ready (`reviews.routes.ts:108-150`); UI has no edit/delete controls |
| Web | `/account/contributions` | list my contributions + status tabs | `GET /me/contributions?status&category&page&limit` | exists | Session | own | CONTRACT_MISMATCH | F-16. UI statuses `needs-revision\|pending\|approved` vs `DRAFT,PENDING,NEEDS_REVISION,APPROVED,REJECTED,WITHDRAWN` (`contribution.validator.ts:3-10`); UI needs `title,subtitle,fieldLabel,previousValue,proposedValue,note`, summary has none (only category, targetEntityType/Id, status, sourceNote, version, timestamps); tab handler accepts `"rejected"` not `"needs-revision"` (`account-contributions-client.tsx:60-67`) so that tab is dead |
| Web | `/account/contributions` | view change detail (proposed vs previous, decision reason) | `GET /contributions/{id}` | exists | Session | owner | PARTIAL | detail returns `proposedPayload`,`diffSummary{changedFields}`,`conflict`,`currentTargetVersion`; NO previous values, no target display name, no moderator reason (`community.validator.ts:164-171`) |
| Web | `/account/contributions` | "সম্পাদনা করুন" (needs revision) | `PATCH /contributions/{id}` `{proposedPayload,sourceNote,expectedVersion,baseVersion}`; resets status to PENDING | exists; allowed in DRAFT/PENDING/NEEDS_REVISION | Session | owner | PARTIAL | link goes to the empty new-entry form `/contribute/doctor` (`mocks/account.mock.ts:44`); no prefilled edit route exists |
| Web | `/account/contributions` | withdraw | `POST /contributions/{id}/withdraw` | exists (DRAFT/PENDING/NEEDS_REVISION only) | Session | owner | PARTIAL | API ready; no withdraw button in UI |
| Web | `/account/settings` | logout | `POST /api/auth/sign-out` | exists | Cookie | n/a | SECURITY_ISSUE | demo-only: `account-settings-client.tsx:15-18`, `account-shell.tsx:31-34` (F-06) |
| Web | `/account/settings` | "অ্যাকাউন্ট মুছে ফেলার অনুরোধ" | account deletion request | none (`/delete-user` disabled `auth.ts:88-92`; no `/me` DELETE) | Session | owner | MISSING | `account-settings-client.tsx:14,100-118` shows a fake "গৃহীত (ডেমো)" state; docs say deferred (`docs/backend/API_ROUTES.md:128`) |
| Web | `/help` | topic search | none (static, client filter) | n/a | Anon | n/a | NOT_REQUIRED | `components/help/help-center-client.tsx:38-49`; area dropdown unused |
| Web | `/about`, `/faq`, `/how-it-works`, `/medical-disclaimer`, `/privacy`, `/terms`, `/transparency` | read static content | none | n/a | Anon | n/a | NOT_REQUIRED | `constants/pages.constant.ts` |


### 12.2 Admin (SECURITY_ISSUE 2, MISSING 32, CONTRACT_MISMATCH 25, PARTIAL 30, READY 23, NOT_REQUIRED 8 (total 120))

### (a) Coverage matrix
Legend: Auth column "S" = Better Auth session (cookie or Bearer). Status: READY, MISSING, PARTIAL, CONTRACT_MISMATCH, SECURITY_ISSUE, NOT_REQUIRED. `*` after a status means "backend operation exists but typed response is `z.unknown()`" (see section F-19). IDs in the last column refer to findings in (b).
#### A1. Shell, login, session, profile, error pages
| Application | Page/Screen | User Action | Required API | Existing API | Authentication | Authorization | Status | Evidence (file:line) |
|---|---|---|---|---|---|---|---|---|
| Admin | `/login` | Google sign-in | `POST /api/auth/sign-in/social` | same (Better Auth) | none | trusted callback origin (`ADMIN_APP_URL`/CORS env) | READY | `ADM/components/auth/admin-login-card.tsx:24-27`; `apps/api/src/app.ts:72`; `apps/api/src/lib/auth/auth.config.ts:19` |
| Admin | `/login` | Post-login redirect `?next=` | none (client) | `getSafeRedirectPath` | none | n/a | READY | `ADM/components/auth/admin-login-card.tsx:21`; `packages/api-client/src/auth-client.ts` |
| Admin | `/login` | Post-login: reject non-staff accounts (USER role signs in OK) | `GET /api/v1/me` then role/permission check | `GET /me` exists, client check absent | S | staff = VERIFIER/MODERATOR/ADMIN or delegated moderator | PARTIAL | no caller of `/me` in `ADM`; `apps/api/src/modules/users/users.routes.ts:13-26`; F-01,F-02 |
| Admin | all pages (shell) | Route guard / session bootstrap / role-gated nav | `GET /api/v1/me` (401 to /login, 403 to /forbidden) | `GET /me` returns `role`,`permissions` only | S | per page, see rows below | SECURITY_ISSUE | no `middleware.ts`/`proxy.ts` in `ADM`; `ADM/components/shared/admin-shell.tsx:17-28` (only checks pathname for /login,/forbidden); nav unfiltered `ADM/components/shared/admin-navigation.tsx:136-146`; F-01 |
| Admin | all pages | Session transport admin origin to API origin | cookie or Bearer | cookie `SameSite=Lax`, host-only on API origin; writes need `Origin` in trusted list | S | `requireCookieWriteOrigin` | PARTIAL | `apps/api/src/lib/auth/auth.ts:163-168`; `apps/api/src/lib/auth/credentials.ts:36-47`; `apps/api/src/middleware/cors.middleware.ts:49-57`; F-18 |
| Admin | `/forbidden` | Static 403 screen; reached after server 403 | none | none (nothing routes to it) | none | n/a | NOT_REQUIRED | `ADM/app/forbidden/page.tsx`; unused by any guard |
| Admin | `error.tsx`, `not-found.tsx` | Render error/404 | none | none | none | n/a | NOT_REQUIRED | `ADM/app/error.tsx`, `ADM/app/not-found.tsx` (note `notFound()` is called today from mock lookups only) |
| Admin | `/profile` | Show identity (name/email/role/permissions) | `GET /api/v1/me` | exists (typed `MeUserDto`) | S | any active user | PARTIAL | page is hardcoded "মো. রাকিব আলী", `ADM/app/profile/page.tsx:65,83`; `CON/validators/user.validator.ts:20-33`; permissions list is static copy (`profile/page.tsx:20-25`) incl. complaints line 23 |
| Admin | `/profile` | Show "responsibility area" (delegation scope) | own active delegations | none (`GET /admin/role-delegations` lists everyone, ADMIN only; `/me` omits delegations) | S | `role:delegate` | MISSING | `API/roles/admin-roles.routes.ts:19-33`; `apps/api/src/modules/users/users.service.ts:25-33`; F-02 |
| Admin | `/profile` | Last-active / sessions list | Better Auth `GET /api/auth/list-sessions` | exists | S | self | READY | docs in `apps/api/src/lib/auth/auth.ts` (Better Auth core); UI static `profile/page.tsx:100-104` |
| Admin | `/profile` + nav | Sign out | `POST /api/auth/sign-out` | exists (client `adminAuthClient.signOut()` not called) | S | self | PARTIAL | fake handler `ADM/app/profile/page.tsx:117-123`; no sign-out in `ADM/components/shared/admin-navigation.tsx`; F-01 |
| Admin | `/profile` | Update display name (not in UI) | `PATCH /api/v1/me` | exists | S | self | NOT_REQUIRED | `apps/api/src/modules/users/users.routes.ts:28-47` |
#### A2. Overview dashboard (`/`)
| Application | Page/Screen | User Action | Required API | Existing API | Authentication | Authorization | Status | Evidence (file:line) |
|---|---|---|---|---|---|---|---|---|
| Admin | `/` | KPI cards (doctors, clinics, blood banks, pending community) | `GET /api/v1/admin/dashboard` | exists, typed `AdminDashboardSummary` | S | `requireRole(VERIFIER,MODERATOR,ADMIN)` | PARTIAL | `API/dashboard/admin-dashboard.routes.ts:14-30`; UI `ADM/app/page.tsx:89`, `ADM/mocks/admin.mock.ts:13-38`; delegated moderators (role USER) get 403 (F-02); counts are global/unscoped for scoped verifiers (F-17) |
| Admin | `/` | "Recent facilities" table | recent facilities (name, type, source code, verification) | none (`recentAuditEvents` only) | S | n/a | MISSING | `API/dashboard/admin-dashboard.service.ts:194-217`; `ADM/app/page.tsx:229`; F-17 |
| Admin | `/` | Chart: visits and logins per weekday | analytics endpoint | none | S | n/a | MISSING | `ADM/components/overview/overview-analytics-charts.tsx:17,45`; `ADM/mocks/admin.mock.ts:375-383`; F-17 |
| Admin | `/` | Chart: verified vs pending per category (doctor/clinic/blood bank/pharmacy/ambulance) | per-category verification counts | none (only facilities verified/unverified totals) | S | n/a | MISSING | `ADM/mocks/admin.mock.ts:385-391`; `API/dashboard/admin-dashboard.service.ts:163-184`; F-17 |
| Admin | `/` | Work-queue deep links (/submissions,/reviews,/verification) | none | links only | S | none | NOT_REQUIRED | `ADM/app/page.tsx:25-45` |
#### A3. Directory: hospitals, clinics, blood banks (facilities)
Shared list component: `ADM/components/shared/admin-directory-table-client.tsx`. Shared form: `ADM/components/shared/admin-facility-form.tsx`. Hospital editor wraps the form and adds department/visitor-step tabs: `ADM/components/hospitals/hospital-editor-client.tsx`.
| Application | Page/Screen | User Action | Required API | Existing API | Authentication | Authorization | Status | Evidence (file:line) |
|---|---|---|---|---|---|---|---|---|
| Admin | `/hospitals` `/clinics` `/blood-banks` | List with pagination | `GET /admin/facilities?facilityType=hospital\|clinic_diagnostic\|blood_bank&page&limit` | exists, response `z.unknown()`, raw DB row | S | `directory:manage` (MODERATOR, ADMIN) | PARTIAL* | `API/directory/admin-facilities.routes.ts:35-55`; `admin-facilities.service.ts:22-59`; UI has no pagination (all in-memory) F-05 |
| Admin | same | Search `q` (name/code/area) | `q` param | none | S | `directory:manage` | MISSING | query schema only `facilityType,page,limit` `admin-facilities.routes.ts:44-51`; UI `admin-directory-table-client.tsx:60-74`; F-05 |
| Admin | same | Filter by status (`needs-verification,pending,registry-matched,verified,private`) | `verificationStatus`, `publicationStatus` params | none | S | `directory:manage` | CONTRACT_MISMATCH | UI taxonomy `ADM/constants/navigation.constant.ts:58-65` vs enums; F-22 |
| Admin | same | Filter by upazila (area) | `upazila` param | none (rows only carry `upazilaId` uuid, not slug/name) | S | `directory:manage` | MISSING | `admin-facilities.service.ts:51-56` returns raw row; F-05 |
| Admin | same | View drawer (name, area, code, status) | row fields incl. upazila name, dghsCode/licenseNo, verification | partial in list row | S | `directory:manage` | PARTIAL | `ADM/lib/admin-drawer.ts:15-27`; raw row has `dghsCode`,`verificationStatus`, no upazila slug/name |
| Admin | same | Archive (confirm dialog with optional reason) | `DELETE /admin/facilities/{id}` (+ optional reason) | exists, no body/reason | S | `directory:manage` | PARTIAL | `admin-facilities.routes.ts:95-110`; `admin-facilities.service.ts:208-243` (sets `deletedAt`, writes audit w/o reason); dialog `ADM/components/shared/admin-archive-dialog.tsx` collects reason that cannot be sent; F-06 |
| Admin | same | Restore / browse archived | `PATCH` publicationStatus + include archived list | none: update/list filter `deletedAt IS NULL` | S | `directory:manage` | MISSING | `admin-facilities.service.ts:31,161` ; F-06 |
| Admin | same | Export button (demo notice only) | export | none | S | n/a | NOT_REQUIRED | `admin-directory-table-client.tsx:104-111`; remove or do client CSV |
| Admin | `/hospitals/new` `/clinics/new` `/blood-banks/new` | Create facility | `POST /admin/facilities` with `AdminFacilityInput` (`facilityType` fixed per route) | exists, response `z.unknown()` (raw row) | S | `directory:manage` | CONTRACT_MISMATCH* | form fields `admin-facility-form.tsx:129-209` vs `CON/validators/admin-directory.validator.ts:87-108`; F-12 |
| Admin | same | Select upazila | `AdminFacilityInput.upazilaSlug` enum | exists; UI values identical | S | n/a | READY | `ADM/constants/navigation.constant.ts:67-74`; `CON/validators/facility.validator.ts:19-25` |
| Admin | same | "Source note" (required free text) | `sourceId` uuid from `POST /admin/sources` | field type mismatch | S | `verification:execute` for sources | CONTRACT_MISMATCH | `admin-facility-form.tsx:190`; `admin-directory.validator.ts:106`; moderators have verification:execute, ok; F-12 |
| Admin | same | Upload logo / photos | `POST /admin/files/upload` (multipart) then `photoFileId` | upload exists; `AdminFacilityInput` has no `photoFileId`/`imageAlt` although column exists | S | `directory:manage` | PARTIAL | `API/files/admin-files.routes.ts:36-48`; `apps/api/src/db/schema/facilities.schema.ts:38-41`; F-20 |
| Admin | `/hospitals/[id]` `/clinics/[id]` `/blood-banks/[id]` | Load record for editing (incl. DRAFT/ARCHIVED) | `GET /admin/facilities/{id}` | none; public detail returns PUBLISHED only | S | `directory:manage` | MISSING | `apps/api/src/modules/hospital/hospital.service.ts:25`, `clinics.service.ts:41`, `blood-banks.service.ts:27`; pages use mock find/hardcoded `ADM/app/hospitals/[id]/page.tsx:14-20`; F-03 |
| Admin | same | Save edits | `PATCH /admin/facilities/{id}` `AdminFacilityUpdate` | exists, `z.unknown()`; no `expectedVersion` | S | `directory:manage` | PARTIAL* | `admin-facilities.routes.ts:75-93`; `admin-facilities.service.ts:148-205` (version incremented, never compared); F-21 |
| Admin | same | Change publication status (publish / unpublish) | `publicationStatus` in PATCH | exists, but UI has no control | S | `directory:manage` | PARTIAL | `admin-directory.validator.ts:110-114`; no field in form |
| Admin | `/clinics/[id]` `/blood-banks/[id]` `/hospitals/[id]` | Tab "যাচাই ইতিহাস" (facility history) | `GET /admin/audit-events?entityType&entityId` | exists but entity vocab split (`healthcare_facility` vs `facility`) | S | `audit:read` (ADMIN only) while editors are MODERATOR | CONTRACT_MISMATCH | `admin-facilities.service.ts:113,200,236` vs `admin-verification.service.ts:217-232`; `API/audit/admin-audit.routes.ts:22`; F-16 |
| Admin | `/clinics/[id]` | Tab "সেবা ও মূল্য" (test + price rows) | `GET/POST /admin/test-prices` (clinic_diagnostic/hospital only) | exists (see A8) | S | `test_price:manage` | PARTIAL | `ADM/components/shared/admin-facility-services-tab.tsx` is local state (`INITIAL_SERVICE_ROWS`); `admin-tests.service.ts:62-71` |
| Admin | `/blood-banks/[id]` | Tab "সেবা ও মূল্য" (transfusion services + fees) | CRUD on `blood_bank_services` | none (table exists, public read only) | S | `directory:manage` | MISSING | `apps/api/src/db/schema/blood-bank.schema.ts:16-45`; no admin route; F-11 |
| Admin | `/hospitals/[id]` `/hospitals/new` | Tab "বিভাগ ও সময়সূচি" (departments, OPD hours) | CRUD `hospital_departments` | none | S | `directory:manage` | MISSING | `ADM/components/hospitals/hospital-editor-client.tsx:35-42,119-165`; `apps/api/src/db/schema/hospital.schema.ts:18-45`; F-11 |
| Admin | same | Hospital fees / counter location | CRUD `hospital_fees` | none (UI has no fees tab, but page copy and `hospital_fees` need it) | S | `directory:manage` | MISSING | `hospital.schema.ts:47-78`; F-11 |
| Admin | same | Tab "ভিজিটর গাইড" (visitor steps + media) | CRUD `hospital_visitor_steps` | none | S | `directory:manage` | MISSING | `hospital-editor-client.tsx:43-51,210-265`; `hospital.schema.ts:80-110`; F-11 |
| Admin | same | Hospital services (`facility_services`) and contacts | CRUD services/contacts | none (no UI tab; emergency contacts are global) | S | `directory:manage` | MISSING | `apps/api/src/db/schema/facilities.schema.ts:84-96`; F-11 |
| Admin | same | Upload SVG schedule chart / step diagrams (`allowSvg`) | upload accepting SVG | upload accepts only jpeg/png/webp (+pdf for evidence) | S | `directory:manage` | CONTRACT_MISMATCH | `hospital-editor-client.tsx:171,262`; `apps/api/src/utils/r2.ts:13-20`; F-20 |
#### A4. Pharmacies and ambulances (`/pharmacies-ambulances/**`, one UI route for two backend resources)
| Application | Page/Screen | User Action | Required API | Existing API | Authentication | Authorization | Status | Evidence (file:line) |
|---|---|---|---|---|---|---|---|---|
| Admin | `/pharmacies-ambulances` | List pharmacies | `GET /admin/facilities?facilityType=pharmacy` | exists | S | `directory:manage` | PARTIAL* | same gaps as A3 list; `ADM/app/pharmacies-ambulances/page.tsx:20-26` |
| Admin | `/pharmacies-ambulances` | List ambulances (mixed in same table) | `GET /admin/ambulances` | none (public `/ambulances` is PUBLISHED only) | S | `directory:manage` | MISSING | no ambulance GET/PATCH/DELETE in `API/directory/admin-facilities.routes.ts` (only POST `:112-128`); `apps/api/src/modules/ambulances/ambulances.service.ts:47`; F-04 |
| Admin | same | Archive pharmacy | `DELETE /admin/facilities/{id}` | exists | S | `directory:manage` | PARTIAL | as A3 |
| Admin | same | Archive ambulance | `DELETE /admin/ambulances/{id}` | none (`ambulance_services` has `deletedAt`) | S | `directory:manage` | MISSING | `apps/api/src/db/schema/ambulance.schema.ts:45-50`; F-04 |
| Admin | `/pharmacies-ambulances/new` | Create pharmacy | `POST /admin/facilities` (`facilityType=pharmacy`) | exists | S | `directory:manage` | CONTRACT_MISMATCH* | form has no type switch; license goes to `licenseNo` not `dghsCode`; F-12 |
| Admin | same | Create ambulance | `POST /admin/ambulances` `AdminAmbulanceInput` | exists, `z.unknown()` | S | `directory:manage` | CONTRACT_MISMATCH* | needs `vehicleType`,`coverageArea`,`publishedFareBdt`; form lacks them and sends `registryCode`,`mapsUrl` that ambulance contract rejects (`.strict()`): `CON/validators/admin-directory.validator.ts:160-173`; F-12 |
| Admin | `/pharmacies-ambulances/[id]` | Load record (id ambiguous: pharmacy vs ambulance) | `GET /admin/facilities/{id}` / `GET /admin/ambulances/{id}` | none | S | `directory:manage` | MISSING | `ADM/app/pharmacies-ambulances/[id]/page.tsx:15-19`; F-03,F-04 |
| Admin | same | Edit pharmacy | `PATCH /admin/facilities/{id}` | exists | S | `directory:manage` | PARTIAL* | as A3 |
| Admin | same | Edit ambulance | `PATCH /admin/ambulances/{id}` | none | S | `directory:manage` | MISSING | F-04 |
#### A5. Doctors and chambers
| Application | Page/Screen | User Action | Required API | Existing API | Authentication | Authorization | Status | Evidence (file:line) |
|---|---|---|---|---|---|---|---|---|
| Admin | `/doctors` | List with pagination | `GET /admin/doctors?page&limit` | exists, `z.unknown()`, raw doctor row | S | `doctor:manage` (MODERATOR, ADMIN) | PARTIAL* | `API/directory/admin-doctors.routes.ts:33-50`; `admin-doctors.service.ts:22-48`; UI has no pagination |
| Admin | `/doctors` | Search name/specialty/BMDC | `q` | none | S | `doctor:manage` | MISSING | query only `page,limit` `admin-doctors.routes.ts:42-45`; `ADM/app/doctors/page.tsx:37-50` filters client-side; F-05 |
| Admin | `/doctors` | Filter status / area | `verificationStatus`,`publicationStatus`,`upazila` | none; doctor has no upazila (derived from chambers) | S | `doctor:manage` | MISSING | `apps/api/src/db/schema/doctors.schema.ts:36-80`; F-05 |
| Admin | `/doctors` | Table columns: specialty, chamber count/label | specialties + chamber summary in list item | none (raw doctor row only) | S | `doctor:manage` | MISSING | `admin-doctors.service.ts:32-36`; `ADM/types/admin.type.ts:58-67`; F-05 |
| Admin | `/doctors` | Archive doctor | `DELETE /admin/doctors/{id}` | exists (typed `{id,archived}`), no reason | S | `doctor:manage` | PARTIAL | `admin-doctors.routes.ts:91-106`; `admin-doctors.service.ts:158-187`; F-06 |
| Admin | `/doctors/new` | Create doctor | `POST /admin/doctors` `AdminDoctorInput` | exists, `z.unknown()` (raw row) | S | `doctor:manage` | CONTRACT_MISMATCH* | see field table F1 below; F-10 |
| Admin | `/doctors/new` | Specialty pick | `GET /admin/specialties` then `specialtyIds: uuid[]` | exists; UI uses hard-coded slugs (`medicine`...) | S | `doctor:manage` | CONTRACT_MISMATCH | `ADM/constants/navigation.constant.ts:76-82`; `admin-doctors.routes.ts:108-119`; F-10,F-14 |
| Admin | `/doctors/new` | Draft vs "submit for verification" intent | `publicationStatus` DRAFT/PUBLISHED, verification starts `PENDING` | no "submit" semantics | S | `doctor:manage` | CONTRACT_MISMATCH | `ADM/components/doctors/doctor-editor-client.tsx:69-82`; `admin-doctors.service.ts:61-66`; F-10 |
| Admin | `/doctors/new` | Add chamber(s) with weekly slots | `POST /admin/chambers` `AdminChamberInput` (one call per chamber) | exists, `z.unknown()` | S | `doctor:manage` | CONTRACT_MISMATCH* | field table F2; no atomic doctor+chambers; F-10 |
| Admin | `/doctors/new` | Upload portrait | `POST /admin/files/upload` purpose `DOCTOR_PHOTO` then `photoFileId` | exists (typed response) | S | `directory:manage` (doctor-only managers fine: MODERATOR/ADMIN have both) | READY | `API/files/admin-files.routes.ts:36-48`; `AdminDoctorInput.photoFileId` `admin-directory.validator.ts:41` |
| Admin | `/doctors/[slug]` | Load doctor + chambers for editing (incl. DRAFT) | `GET /admin/doctors/{id}` with specialties, chambers, slots | none | S | `doctor:manage` | MISSING | public reads PUBLISHED only `apps/api/src/modules/doctors/doctors.repository.ts:40,198`; page uses mock `ADM/app/doctors/[slug]/page.tsx:12-13`; route key is slug but API key is uuid F-26; F-03 |
| Admin | `/doctors/[slug]` | Save profile | `PATCH /admin/doctors/{id}` `AdminDoctorUpdate` | exists, `z.unknown()`, no `expectedVersion` | S | `doctor:manage` | PARTIAL* | `admin-doctors.routes.ts:71-89`; `admin-doctors.service.ts:93-156`; F-21 |
| Admin | `/doctors/[slug]` | Edit existing chamber | `PATCH /admin/chambers/{id}` | none | S | `doctor:manage` | MISSING | only POST `API/directory/admin-chambers.routes.ts:17-32`; F-10 |
| Admin | `/doctors/[slug]` | Remove chamber (trash icon) | `DELETE /admin/chambers/{id}` | none | S | `doctor:manage` | MISSING | `ADM/components/doctors/doctor-chamber-editor-card.tsx:57-67`; F-10 |
| Admin | `/doctors/[slug]` | "No overlapping schedules / one primary" rule shown in UI | server validation | none (no overlap check, no unique primary; no DB constraint) | S | n/a | PARTIAL | `admin-chambers.service.ts:75,100-111` (inserts as given); `apps/api/src/db/schema/doctors.schema.ts:142-163`; UI copy `doctor-editor-client.tsx:145-148`; F-10 |
| Admin | `/doctors/[slug]` | Verify doctor | `POST /admin/verification` entityType `doctor` | exists | S | `verification:execute` + scope (`category:"doctor"` => unscoped delegation) | READY* | `admin-verification.service.ts:99-111` |
#### A6. Specialties and medical-test catalogs
| Application | Page/Screen | User Action | Required API | Existing API | Authentication | Authorization | Status | Evidence (file:line) |
|---|---|---|---|---|---|---|---|---|
| Admin | `/specialties` | List | `GET /admin/specialties` | exists, `z.array(z.unknown())` | S | `doctor:manage` | READY* | `API/directory/admin-doctors.routes.ts:108-119`; UI is static `ADM/app/specialties/page.tsx:28-37` |
| Admin | `/specialties` | Search / status / "area" filters | n/a (catalog is small, no area) | n/a | S | n/a | NOT_REQUIRED | UI "status"/"area" columns are fake (`areaKey:"sadar"`, status "সক্রিয়") `specialties/page.tsx:28-37`; remove columns |
| Admin | `/specialties/new` | Create | `POST /admin/specialties` `AdminSpecialtyInput{name,iconName?,description?}` | exists, `z.unknown()` | S | `doctor:manage` | CONTRACT_MISMATCH* | form posts via facility action with fields `name,address(hidden),area(icon),sourceNote(desc)` `ADM/components/catalog/catalog-item-form.tsx:53,125,135,153`; F-14 |
| Admin | `/specialties/[id]` | Load / edit / archive | `GET`/`PATCH`/`DELETE /admin/specialties/{id}` | none; `id` in UI is a slug constant | S | `doctor:manage` | MISSING | `ADM/app/specialties/[id]/page.tsx:12-17`; F-14 |
| Admin | `/medical-tests` | List | `GET /admin/tests` | exists, `z.array(z.unknown())` | S | `test_price:manage` (VERIFIER ok) | READY* | `API/directory/admin-tests.routes.ts:42-53`; UI uses constants `ADM/app/medical-tests/page.tsx:7-17` |
| Admin | `/medical-tests/new` | Create (category blood/imaging/other, shortName) | `POST /admin/tests` `AdminMedicalTestInput` | exists, `z.unknown()` | S | `test_price:manage` plus `assertDirectoryScope(tx,actor)` (scoped verifiers 403) | CONTRACT_MISMATCH* | `admin-tests.service.ts:24-32`; categories match (`CON ...:119`, `ADM/constants/navigation.constant.ts:93-97`); form reuses facility action `catalog-item-form.tsx:53`; F-07,F-14 |
| Admin | `/medical-tests/[id]` | Load / edit / archive | `GET`/`PATCH`/`DELETE /admin/tests/{id}` | none | S | `test_price:manage` | MISSING | `ADM/app/medical-tests/[id]/page.tsx:12-18`; F-14 |
#### A7. Test prices (`/test-prices/**`)
| Application | Page/Screen | User Action | Required API | Existing API | Authentication | Authorization | Status | Evidence (file:line) |
|---|---|---|---|---|---|---|---|---|
| Admin | `/test-prices` | List + search `q` + upazila filter + pagination | `GET /admin/test-prices?q&upazila&testId&facilityId&page&limit` | exists, typed `AdminTestPriceItem` | S | `test_price:manage`; VERIFIER limited by `priceScope` | READY | `API/directory/admin-tests.routes.ts:73-94`; `admin-test-prices.repository.ts:29-36,103-142` |
| Admin | `/test-prices` | Filter by verification status | `verificationStatus` param | none | S | `test_price:manage` | MISSING | query schema `admin-tests.routes.ts:80-88`; F-05,F-22 |
| Admin | `/test-prices` | Row price label "৪৫০ টাকা" | `priceBdt` numeric string (`null` = unknown) | exists; UI must format and keep `null` | S | n/a | READY | `AdminTestPriceRecordSchema` `CON/validators/admin-directory.validator.ts:138-152` |
| Admin | `/test-prices/[id]` | Load record | `GET /admin/test-prices/{id}` | exists, typed | S | `test_price:manage` within scope (404 if out of scope) | READY | `admin-tests.routes.ts:96-110`; `admin-test-prices.repository.ts:144-159` |
| Admin | `/test-prices/new` `/[id]` | Pick test | `GET /admin/tests` ids (uuid) | exists; UI hardcodes `cbc/ecg/...` slugs | S | `test_price:manage` | CONTRACT_MISMATCH | `ADM/components/shared/admin-test-price-form.tsx:55,68-72`; `ADM/constants/navigation.constant.ts:101-106` |
| Admin | same | Pick facility | facility lookup for hospital/clinic_diagnostic | only `GET /admin/facilities` (`directory:manage`: VERIFIER 403) | S | VERIFIER lacks `directory:manage` | PARTIAL | `admin-test-price-form.tsx:57,74-79` constants `ADMIN_FACILITY_SELECT_OPTIONS`; F-07 |
| Admin | same | Source note (required) | `sourceId` uuid (required) from `GET/POST /admin/sources` | upsert requires uuid; `GET /sources` fails for scoped verifiers | S | `verification:execute` + unscoped delegation for verifiers | PARTIAL | `CON ...:133`; `admin-verification.service.ts:25-33`; F-07 |
| Admin | same | Save price (create/update) | `POST /admin/test-prices` `AdminTestPriceUpsert` (create omits, update requires `expectedVersion`) | exists, typed response, 409 on stale | S | `test_price:manage` + facility scope | CONTRACT_MISMATCH | `admin-tests.service.ts:75-110`; form uses facility action (`admin.action.ts:116`), fields `name,facilityId,area,address(=price),registryCode(=date),sourceNote`; Bangla digits `৪৫০` fail regex `^0*\d{1,10}...` (`CON ...:17-21`, ASCII `\d`); F-13 |
| Admin | same | Effective date field | none (no column/field) | none | S | n/a | MISSING | `admin-test-price-form.tsx:137-142`; `apps/api/src/db/schema/diagnostics.schema.ts:33-62`; drop field or use history `recordedAt` |
| Admin | `/test-prices/[id]` | Price history panel (not in UI yet) | `GET /admin/test-prices/{id}/history` | exists, `z.array(z.unknown())` | S | `test_price:manage` + scope | READY* | `admin-tests.routes.ts:132-148`; `admin-tests.service.ts:146-180` |
| Admin | `/test-prices` | Archive/delete price row (trash icon) | delete/archive price | none | S | n/a | MISSING | `admin-directory-table-client.tsx:188-199` shared button; no DELETE route in `admin-tests.routes.ts`; F-13 |
| Admin | `/test-prices/*` | Verify price | `POST /admin/verification` entityType `test_price` | exists | S | `verification:execute` + scope | READY* | `admin-verification.service.ts:181-215` |
#### A8. Community moderation: submissions (contributions) and reviews
| Application | Page/Screen | User Action | Required API | Existing API | Authentication | Authorization | Status | Evidence (file:line) |
|---|---|---|---|---|---|---|---|---|
| Admin | `/submissions` | List queue | `GET /admin/contributions?status&page&limit` | exists, typed `AdminContributionQueueItem` | S | `assertModerator` + `contributionScope` | PARTIAL | `API/moderation/admin-moderation.routes.ts:68-84`; `moderation-queue.service.ts:161-186` |
| Admin | `/submissions` | Row fields: title (target name), kind label, change summary, area | target name, upazila, current vs proposed | item has `category,targetEntityType,targetEntityId,status,sourceNote,version,submittedByName,proposedPayload,baseVersion` only | S | moderator | CONTRACT_MISMATCH | `CON/validators/community.validator.ts:214-219`; `ADM/types/admin.type.ts:131-139`; F-08 |
| Admin | `/submissions` | Filters (category/area/search) | `category`,`q`,`upazila` | only `status` | S | moderator | MISSING | `admin-moderation.routes.ts:76-78`; F-08 |
| Admin | `/submissions` | Inline Approve / Reject buttons | `POST /admin/contributions/{id}/approve\|reject` body `{reason, expectedVersion, sourceId?}` | exists; UI sends nothing and has no reason/version | S | moderator; self-moderation blocked | CONTRACT_MISMATCH | `ADM/app/submissions/page.tsx:63-83`; `CON ...:191-201`; `moderation-decisions.service.ts:102-120`; F-08 |
| Admin | `/submissions/[id]` | Load detail | `GET /admin/contributions/{id}` | exists, typed | S | moderator + scope | READY | `API/moderation/moderation-detail.routes.ts:46-60` |
| Admin | `/submissions/[id]` | "Before vs proposed" diff | current target values / conflict flag | not provided (admin item has only `proposedPayload`,`baseVersion`; owner detail has `diffSummary/conflict/currentTargetVersion`) | S | moderator | PARTIAL | `moderation-queue.service.ts:248-261` vs `CON/validators/community.validator.ts:~140-150 (ContributionDetailSchema)`; F-08 |
| Admin | `/submissions/[id]` | Approve (publishes patch to doctor/facility/test price) | `POST .../approve` | exists; only doctor, facility(hospital/clinic/blood_bank/pharmacy) and test_price targets are appliable; new-record proposals, ambulance, emergency_contact => 409 | S | moderator | PARTIAL | `apps/api/src/modules/contributions/contribution-approval.service.ts:62,69,99,125,153`; test_price also needs `sourceId` (no picker in UI); F-08 |
| Admin | `/submissions/[id]` | Request revision ("সংশোধন চান") | `POST .../request-revision` | exists | S | moderator | READY | `admin-moderation.routes.ts:132-137` |
| Admin | `/submissions/[id]` | Reject | `POST .../reject` | exists, UI has no reject button | S | moderator | READY | `admin-moderation.routes.ts:126-131`; `ADM/components/submissions/submission-review-client.tsx:383-406` (only approve/changes) |
| Admin | `/submissions/[id]` | Decision submit (reason min 3, max 400) | reuse review action | action is review-moderation mock | S | moderator | CONTRACT_MISMATCH | `submission-review-client.tsx:37-40` uses `submitReviewModerationAction`; `redactedText` field misused for change summary `:326-334`; F-08 |
| Admin | `/reviews` | List queue + status | `GET /admin/reviews?status&page&limit` | exists, typed `AdminReviewQueueItem` | S | moderator + scope | PARTIAL | `admin-moderation.routes.ts:50-66`; `moderation-queue.service.ts:134-159` |
| Admin | `/reviews` | Show target name + link, area, entity type tab (doctor/clinic/blood-bank), search | `targetName`, `targetSlug`, `upazila`, `targetType`/`q` filters | item has `targetType,targetId` only; only `status` filter | S | moderator | CONTRACT_MISMATCH | `CON/validators/community.validator.ts:66-79,209-212`; `ADM/app/reviews/page.tsx:21-26,36-47,100-115`; F-08 |
| Admin | `/reviews` | Status filter values (`pending/approved`...) | `status` PENDING/APPROVED/REJECTED | exists | S | moderator | READY | enums `apps/api/src/db/schema/enums.ts:79-83`; map in F-22 |
| Admin | `/reviews/[id]` | Load detail | `GET /admin/reviews/{id}` | exists, typed (includes raw `comment`, `redactedComment`) | S | moderator + scope | READY | `moderation-detail.routes.ts:32-46` |
| Admin | `/reviews/[id]` | Approve with redacted text | `POST /admin/reviews/{id}/approve` `{reason, expectedUpdatedAt, redactedComment?, removeVisitContext?}` | exists; UI lacks `expectedUpdatedAt`, `removeVisitContext`, names `redactedText` | S | moderator; own review blocked; 409 stale | CONTRACT_MISMATCH | `API/moderation/moderation-decisions.service.ts:22-79`; `CON ...:179-189`; `ADM/components/reviews/review-moderation-detail-client.tsx:124-133` |
| Admin | `/reviews/[id]` | Reject ("বাতিল / ব্যক্তিগত রাখুন") | `POST /admin/reviews/{id}/reject` | exists | S | moderator | READY | `admin-moderation.routes.ts:114-119` |
| Admin | `/reviews/[id]` | "Request changes" ("সংশোধন চান") | review revision op | none (review statuses PENDING/APPROVED/REJECTED only; no endpoint) | S | n/a | MISSING | `review-moderation-detail-client.tsx:195-202`; F-09 |
#### A9. Verification
| Application | Page/Screen | User Action | Required API | Existing API | Authentication | Authorization | Status | Evidence (file:line) |
|---|---|---|---|---|---|---|---|---|
| Admin | `/verification` | Pick / load the record to verify (queue) | verification queue: unverified entities by type/upazila, with source + last verified | none; only generic lists needing `directory:manage`/`doctor:manage` (VERIFIER excluded) | S | scoped VERIFIER by delegation | MISSING | page shows constant `ADM/mocks/admin.mock.ts:367-373`; `ADM/components/verification/record-verification-client.tsx:47-76`; F-07 |
| Admin | `/verification` | Submit decision (approve/pending) | `POST /admin/verification` `{entityType, entityId, verificationStatus(4 values), sourceId?, reason}` | exists, `z.unknown()` response | S | `verification:execute` + entity scope; VERIFIED requires a source for non-doctor entities | CONTRACT_MISMATCH* | UI intent `pending/approve` only, no `entityType/entityId/sourceId`: `ADM/actions/admin.action.ts:27-53`, `ADM/validators/admin.validator.ts:3-10`; `admin-verification.service.ts:81-110,188-197`; F-07 |
| Admin | `/verification` | Evidence notes (textarea) | field | none (`evidenceNotes` has no field; reason max 400) | S | n/a | MISSING | `record-verification-client.tsx:78-84`; `CON ...:256`; F-07 |
| Admin | `/verification` | Checklist checkboxes | client-only | none needed | S | n/a | NOT_REQUIRED | `record-verification-client.tsx:16-21,102-121` |
| Admin | `/verification` | Source list / create source | `GET`/`POST /admin/sources` | exist, `z.unknown()`, (list limited to 100); scoped verifiers get 403 | S | `verification:execute` + unscoped delegation for VERIFIER | PARTIAL* | `API/verification/admin-verification.routes.ts:24-53`; `admin-verification.service.ts:25-33,42-48`; F-07 |
| Admin | `/verification` | Upload evidence file | `POST /admin/files/upload` purpose `VERIFICATION_EVIDENCE` | upload requires `directory:manage` (VERIFIER excluded); no field to attach file to a decision | S | `directory:manage` | PARTIAL | `API/files/admin-files.routes.ts:45`; `admin-files.service.ts:22-28`; `AdminVerificationInputSchema` has no file id; F-20 |
#### A10. Audit log, users, roles, delegations
| Application | Page/Screen | User Action | Required API | Existing API | Authentication | Authorization | Status | Evidence (file:line) |
|---|---|---|---|---|---|---|---|---|
| Admin | `/audit-log` | List events with pagination | `GET /admin/audit-events?page&limit` | exists, typed `AdminAuditEventItem` | S | `audit:read` (ADMIN only); nav shows to all | PARTIAL | `API/audit/admin-audit.routes.ts:23-39`; `admin-audit.service.ts:19-65` |
| Admin | `/audit-log` | Search q / status / area / role columns | `q`, date range, actor name+role, entity label, outcome | filters only exact `actorUserId,action,entityType,entityId`; item has no actor name/role, no outcome, no area, no `metadata` | S | `audit:read` | CONTRACT_MISMATCH | `API/audit/admin-audit.routes.ts:15-22`; `CON/validators/admin-governance.validator.ts:11-21`; `ADM/types/admin.type.ts:120-129`; F-16 |
| Admin | `/audit-log` | "Open" link to entity | map `entityType`+`entityId` to admin route | entity types: doctor, doctor_chamber, specialty, healthcare_facility, facility, ambulance, emergency_contact, medical_test, test_price, file, review, contribution, user, role_delegation, information_source | S | n/a | PARTIAL | grep of `entityType:` in `API/**/*.service.ts`; client-side map needed; F-16 |
| Admin | `/contributors` | List users + search `q` + role + status + pagination | `GET /admin/users?q&role&status&page&limit` | exists, typed `AdminUserSummary` | S | `user:manage` (ADMIN only) | PARTIAL | `API/users/admin-users.routes.ts:31-48`; UI `ADM/components/contributors/contributors-management-client.tsx:55-73` filters local; F-15 |
| Admin | `/contributors` | Display `area`, `contributionsCount`, `accountType` (`public/trusted_verifier/institution_rep/admin`) | fields | `AdminUserSummary{id,name,email,role,status,createdAt,updatedAt}` | S | `user:manage` | CONTRACT_MISMATCH | `CON/validators/admin-governance.validator.ts:267-277`; `ADM/types/admin.type.ts:191-201`; `CON/validators/user.validator.ts:9-14`; F-15 |
| Admin | `/contributors` | Suspend / reactivate (reason optional in UI) | `PATCH /admin/users/{id}/status` `{status, reason min 3}` | exists, typed; revokes sessions | S | `user:manage` + ADMIN lock; self-change blocked; last-admin conflict | CONTRACT_MISMATCH | `API/users/admin-users.routes.ts:67-93`; `admin-users.service.ts:319-368`; UI `contributors-management-client.tsx:231-236` optional reason |
| Admin | `/contributors` | "Block" (third state) | none (`ACCOUNT_STATUSES = ACTIVE, SUSPENDED`) | none | S | n/a | CONTRACT_MISMATCH | `ADM/types/admin.type.ts:191`; `CON/constants/auth.constant.ts:11`; F-15 |
| Admin | `/contributors` | Change role (not in UI) | `PATCH /admin/users/{id}/role` | exists, typed | S | `role:delegate` + ADMIN lock; no self; last admin | READY | `admin-users.routes.ts:95-119`; no UI (F-15) |
| Admin | `/contributors` | Create delegation (verifier/moderator by upazila/category, expiry) (not in UI) | `POST /admin/role-delegations` | exists, typed | S | `role:delegate` + ADMIN lock; target must be ACTIVE; no self; duplicate 409 | READY | `API/roles/admin-roles.routes.ts:35-61`; `admin-roles.service.ts:149-248`; no UI (F-15,F-23) |
| Admin | `/contributors` | List / revoke delegation (not in UI) | `GET`, `DELETE /admin/role-delegations[/{id}]` | exist, typed; list capped at 100 active, no pagination | S | `role:delegate` | READY | `admin-roles.routes.ts:19-33,63-79`; `admin-roles.service.ts:110-147` |
#### A11. Files, emergency contacts, sources (cross-cutting, no dedicated page)
| Application | Page/Screen | User Action | Required API | Existing API | Authentication | Authorization | Status | Evidence (file:line) |
|---|---|---|---|---|---|---|---|---|
| Admin | any form with `ImageUploadDropzone` | Upload image | `POST /admin/files/upload` multipart `{file,purpose}` max 5 MB | exists, typed `AdminFileUploadResponse` | S | `directory:manage` | READY | `API/files/admin-files.routes.ts:19-63`; limits `apps/api/src/utils/r2.ts:13` |
| Admin | any | Remove uploaded image | `DELETE /admin/files/{id}` | exists; no reference check; R2 delete inside DB tx | S | `directory:manage` | SECURITY_ISSUE | `API/files/admin-files.service.ts:130-146` (P3, F-20) |
| Admin | (no screen) | Emergency contacts list / create / update / delete / verify | `GET/POST/PATCH/DELETE /admin/emergency` | only `POST /admin/emergency`; verification supports `emergency_contact` | S | `directory:manage` | NOT_REQUIRED | `admin-facilities.routes.ts:130-148`; no Admin UI page for emergency contacts; backend gap listed F-29 |

### 12.3 Matrix rows changed by this phase

| Application | Screen | Action | Baseline | Now | Evidence |
|---|---|---|---|---|---|
| Web | `/doctors`, `/clinics`, … | search/filter through `@arogdisha/api-client` | CONTRACT_MISMATCH (client sent `search`/`weekday`) | READY (client sends `q`/`day`) | `packages/api-client/tests/directory-client.test.ts` |
| Web | `/hospitals` | hospital contacts | MISSING in client | READY (`getHospitalContacts`) | same test |
| Web | `/doctors/[slug]` | doctor chambers | SECURITY_ISSUE (unpublished doctor's chambers readable by UUID) | READY | `apps/api/tests/pre-integration-hardening.test.ts` |
| Admin | `/doctors/[slug]`, `/doctors` drawer | doctor detail with chambers | MISSING | READY (`GET /admin/doctors/{id}`) | `admin-completion-reads.test.ts` |
| Admin | `/hospitals/[id]`, `/clinics/[id]`, `/blood-banks/[id]`, `/pharmacies-ambulances/[id]` | facility detail incl. DRAFT | MISSING | READY (`GET /admin/facilities/{id}`) | same |
| Admin | `/pharmacies-ambulances*` | ambulance list/detail/update/archive | MISSING (create only) | READY (4 endpoints) | `admin-completion-ambulances.test.ts` |
| Admin | `/doctors/[slug]` | chamber update/remove, overlap + single-primary rules | MISSING | READY (`PATCH`/`DELETE /admin/chambers/{id}`, also stricter `POST`) | `admin-completion-chambers.test.ts` |
| Admin | `/specialties/[id]`, `/medical-tests/[id]` | detail + edit | MISSING | READY (`GET`/`PATCH`; archive impossible: no column) | `admin-completion-catalog.test.ts` |
| Admin | `/doctors`, `/hospitals`, `/clinics`, `/blood-banks` | server-side `q`/status/upazila/specialty filters, typed items | PARTIAL (page/limit only, raw rows) | READY | `admin-completion-reads.test.ts`, `like.test.ts` |
| Admin | shell / dashboard routing | delegated moderator needs to know their scopes | PARTIAL | PARTIAL → `GET /me` now returns `delegations`; dashboard still role-gated (decision in Section 22) | `pre-integration-hardening.test.ts` |
| Web / Admin | `/login` | sign-in failure | SECURITY_ISSUE (fake demo sign-in on any error) | Production builds show an error; demo fallback only outside production | `login-card-client.tsx` |

---

## 13. API Contract Mismatches and Resolutions

The mismatch inventory is the `CONTRACT_MISMATCH` rows above and the field-by-field comparisons in Appendix A (F-14 test list and price rows, F-16/F-17 account statuses, F-09–F-12 filters) and Appendix B (F1–F10). Resolved or changed in this phase:

| # | Mismatch | Resolution |
|---|---|---|
| 1 | api-client sent `search`/`weekday`; API reads `q`/`day`; silently ignored | Renamed in `packages/api-client/src/directory.ts`; tests assert the URL; no web/admin caller used the old names |
| 2 | 16 Admin operations typed `z.unknown()` (raw rows incl. `deletedBy`, `isSample`) | Typed list items for doctors/facilities/ambulances and typed schemas for all 12 new endpoints (`admin-directory-read.validator.ts`); create/update responses now strip internal columns. Still `z.unknown()`: specialty/test lists and the POST/PATCH bodies of doctors/facilities (OpenAPI only; runtime fields are whitelisted) |
| 3 | `GET /me` had no way to express scoped delegations | Additive optional `delegations[]` in `MeUserDtoSchema` |
| 4 | `googleMapsUrl` accepted any `http(s)` host | `GoogleMapsUrlSchema` (https + Google hosts only) on admin facility input |
| 5 | `PATCH /admin/*` update shapes for ambulances/chambers/specialties/tests did not exist | New strict update schemas |

**Not resolved (needs a decision):** error/list envelope vs rule 06's former bilingual `{messageBn, messageEn}` / `{items,page}` (rule 06 now documents the implemented shape and flags the decision); contribution `proposedPayload` allowlist (30 submit keys, ~12 applied on approval); account status vocabularies; Admin account-type enum vs server roles; test price strings (`"450.00"`) vs numbers; Bangla digits in price inputs.

Contract compatibility: every change to an existing schema is additive, with three deliberate exceptions that have **no consumer yet** because Web/Admin are not integrated: internal columns (`deletedAt`, `deletedBy`, `isSample`, `locationId`) were removed from Admin list and mutation responses, `POST /admin/chambers` now rejects overlapping slots, and admin facility input now rejects non-Google map links. The OpenAPI document gained paths only.

---

## 14. Business Logic Audit

Workflows verified from code and tests (Appendix C and F):

| Workflow | Verdict |
|---|---|
| Guest browsing public data | Only `PUBLISHED`, non-deleted rows are exposed. One defect (chambers of unpublished doctors) **fixed** |
| Sign-in, session expiry, logout, suspension | Correct and tested with an in-memory Better Auth adapter; live Google OAuth **not run** |
| Review submit/edit/withdraw | Ownership enforced; one review per user per target is enforced only by an advisory lock + select (no unique index, DB-07); an author can re-open a `REJECTED` review by editing it (BE F-05) |
| Review moderation | `FOR UPDATE`, version CAS, no self-moderation, redaction fields separate from private note; decision reason is stored but **not exposed to the author** (DB-01) |
| Contribution submit/edit/withdraw | Allowlist validated; staged revisions isolate live data; **no duplicate/volume control** (BE F-05) |
| Contribution approval | Applies doctor/facility/test-price patches transactionally with audit; **new-record, ambulance, emergency, chamber and blood-bank-fee proposals always return 409 on approve**, so moderators can only reject them (BE F-10, Web F-03). Product decision needed |
| Verified record becomes public | Price/provenance rules hold (price `null` unless verified and sourced). Verification of doctors drops `sourceId`; chambers/hospital fees/blood-bank services are never stamped (DB-03) |
| Admin edits and provenance | **Fixed in this phase** for ambulances and chambers (a verified record that is materially edited is no longer shown as verified); doctor/facility PATCH still keeps `VERIFIED` (DB-11) and lacks `expectedVersion` |
| Withdrawal, history, audit | Audit rows are written in the same transaction, but carry little metadata (no target/reason/previous value: DB-10) |
| Public privacy | Private moderation notes, staged revisions, audit events and reporter ids are not in public DTOs. **Open:** public reviews expose `users.name` live (BE F-03/DB-16) — product decision (RISK-007/BR-025) |

---

## 15. Authentication and Authorization Audit

- Every `/api/v1/admin/*` route sits behind `requireAuth` (`modules/admin/routes.ts`) plus a permission/role guard or the `assertModerator` scope filter. **No unguarded route** was found (guard table in Appendix C (a)). New endpoints in this phase were reviewed independently: right `requirePermission`, USER and VERIFIER get 403, anonymous 401, covered by tests; the catalog PATCH checks scope **before** existence so there is no 403/404 oracle.
- Backend authorization is independent of the UI. Tests exist for unauthenticated, wrong-role and suspended access; cross-user (IDOR) access to reviews/contributions returns 403/404 by service-level ownership; role escalation is blocked (admin-only, no self-change, last-admin guard).
- **Gaps:** (1) the Admin app has **no** frontend guard or session bootstrap (Admin F-01) — safe for data (the API enforces) but the UI is unprotected and shows mock data; (2) a delegated moderator (role `USER` + delegation) passes moderation routes but gets 403 on `/admin/dashboard` (`requireRole`): `/me` now exposes `delegations` so the shell can route them, the dashboard policy is a decision; (3) the VERIFIER flow is unbuildable as designed (no verification queue; sources and lookups require broader permissions: Admin F-07); (4) 403-vs-404 distinguishes existing UUIDs on contributions/reviews (P3); (5) live Google OAuth, deployed same-site topology and cookie behaviour are **unverified** (cookie is host-only, `SameSite=Lax`: Web, Admin and API must be same-site).

---

## 16. Security and Privacy Findings

No P0 and no committed secrets (only placeholder local URLs in `.env.example`/`.dev.vars.example`; `.env` and `.dev.vars` are git-ignored with no history). Confirmed findings (full evidence in Appendix C):

| ID | Sev | Finding | Status |
|---|---|---|---|
| F-01 | P1 | `GET /doctors/{id}/chambers` readable for unpublished/archived doctors | **Fixed + tested** |
| F-02 | P1 | No rate limiting or anti-bot anywhere; `verifyTurnstile` is dead code that fails open; `/ready` opens a DB connection per hit | Open (infra) |
| F-03 | P1 | Public reviews expose the live Google display name | Open (decision) |
| F-04 | P1 | `wrangler.jsonc` uses one Hyperdrive id and one R2 bucket for default, staging and production; the default block sets `APP_ENV=development` | Open (owner must confirm placeholders) |
| F-05 | P1 | No contribution dedupe/volume control; rejected review re-openable | Open |
| F-07 | P2 | Hard-coded dev auth secret reachable when `APP_ENV` is mistyped | **Fixed** (`isDeployedAuth` is now an allowlist: only unset/`development`/`test` are local) + tested |
| — | P3 | `ILIKE` wildcards not escaped | **Fixed** (public + admin) + tested |
| — | P3 | `googleMapsUrl` accepted any host/http | **Fixed** (admin input) + tested |
| — | P3 | Seed refused only the literal `production` | **Fixed** (allowlist `development`/`test`/`local`) |
| — | P2 | Admin mutation responses returned raw rows (`deletedBy`, `isSample`, `locationId`) | **Fixed** (found by independent review) + tested |
| F-06 | P2 | Sample/fictional data not excluded outside dev (only facilities have `isSample`, never queried) | Open |
| F-15/other | P2–P3 | Public `/openapi.json` and `/reference` in every environment; doctor/facility PATCH last-write-wins; audit rows lack metadata; image/evidence privacy depends on `R2_PUBLIC_URL` being unset and bucket settings (not checked) | Open |

Dependency health: `npm audit --omit=dev` — **8 moderate, 0 high, 0 critical** (unchanged from baseline; all transitive in dev/frontend tooling: drizzle-kit/esbuild, vinext/satori/@vercel/og, fflate). `npm audit` exits 1 while moderate advisories exist; no runtime-path remediation was attempted because the fixes are breaking upgrades.

---

## 17. Performance Findings

Detail: Appendix D §2. Pagination is present with a clamped `limit` (≤ 100) on directory lists; Admin lists were unpaginated in the UI (the UI filters in memory) and now have server filters. Open items (all P2/P3, none blocking at pilot scale): serial queries on `home` (10) and dashboard (13); no trigram index for `ILIKE '%q%'`; unindexed FK/queue-sort columns; count-per-request pagination; `updated_at` not DB-maintained; each facility address edit inserts a new `locations` row and orphans the previous one. Frontend: builds succeed but no bundle-size measurement was taken; all Web/Admin pages are mock-driven, so rendering performance under real data is untested. `generateStaticParams` for dynamic pages is built from mocks and must be revisited at integration.

---

## 18. Missing Implementations Completed

**Backend (12 new Admin endpoints, all typed, permission-guarded, transactional with audit events, soft-delete-aware; 60 tests):**

| Method and path | Permission |
|---|---|
| `GET /admin/doctors/{id}` | `doctor:manage` |
| `GET /admin/facilities/{id}` | `directory:manage` |
| `GET /admin/ambulances`, `GET/PATCH/DELETE /admin/ambulances/{id}` | `directory:manage` |
| `PATCH/DELETE /admin/chambers/{id}` (DELETE deactivates: no `deletedAt` column) | `doctor:manage` |
| `GET/PATCH /admin/specialties/{id}` | `doctor:manage` |
| `GET/PATCH /admin/tests/{id}` | `test_price:manage` + unrestricted scope |

Changes to existing routes (additive): admin doctor/facility lists accept `q`, `publicationStatus`, `verificationStatus`, `upazila`/`specialtyId` and return typed items; `POST /admin/chambers` now rejects overlapping active slots on a weekday and keeps one primary chamber per doctor; `GET /me` returns `delegations`; `PATCH /admin/*` mutation responses no longer contain internal columns.

**Client/contract:** 14 typed admin client functions, `getHospitalContacts`, query-parameter fixes, `GoogleMapsUrlSchema`, `MeDelegationSchema`.

**Governance:** rules 18/19, three skills, `backend-engineer` agent, ADR-0002, documentation corrections, `.env.example` for Web and Admin.

**Frontend (small, design-preserving):** production-safe sign-in and API URL, accessible names on the Admin toolbar controls, complaint remnants removed.

**Intentionally not implemented** (needs a product decision, schema change, or belongs to integration): hospital child-resource write APIs; emergency-contact update/archive; admin restore; verification queue/read; contribution approval for new-record proposals; user upload endpoint; rate limiting; review author display; archive for specialties/tests (no columns); wiring Web/Admin to the API (explicitly out of scope).

---

## 19. Detailed Fix Register

| Issue ID | Severity | Module | Problem | Affected Files | Applied Fix | Verification | Status |
|---|---|---|---|---|---|---|---|
| PIA-01 | P1 | API / public doctors | Chambers (phones, fees, slots) of draft, archived or soft-deleted doctors were readable by UUID (BE F-01) | `apps/api/src/modules/doctors/{doctors.repository,doctors.service,doctors.controller}.ts` | `doctorIsPublished` check + `listPublishedDoctorChambers` returning 404 before any chamber query | `tests/pre-integration-hardening.test.ts` (404 with a single `doctors` query; success path issues the chamber query only afterwards) | FIXED |
| PIA-02 | P2 | API / auth | `isDeployedAuth` was a denylist (`production`/`staging`); a mistyped `APP_ENV` enabled the public dev secret, localhost origins and http callbacks (BE F-07) | `apps/api/src/lib/auth/auth.config.ts`, `auth.ts` | Allowlist: only unset/`development`/`test` are local; everything else is strict | `pre-integration-hardening.test.ts` (`prod`, `preview`, empty → strict); existing `auth-rbac`/`auth-transport` suites pass | FIXED |
| PIA-03 | P1 | api-client | `search`→ must be `q`, `weekday`→`day`; searches/filters were silently ignored; no hospital contacts read (Web F-07) | `packages/api-client/src/directory.ts` | Renamed params, added `getHospitalContacts` | `packages/api-client/tests/directory-client.test.ts` (3 tests) | FIXED |
| PIA-04 | P1 | API / admin reads | No Admin detail read for doctors/facilities; edit pages could not load DRAFT or status-ARCHIVED records (Admin F-03) | `admin-directory-detail.routes.ts`, `admin-doctors-read.service.ts`, `admin-facilities-read.service.ts`, `admin-directory-read.validator.ts` | `GET /admin/doctors/{id}`, `GET /admin/facilities/{id}` with typed DTOs | `admin-completion-reads.test.ts` (401/403/400/404/success/no internal fields) | FIXED |
| PIA-05 | P1 | API / ambulances | Admin could only create ambulances (Admin F-04) | `admin-ambulances.{routes,service}.ts` | List (filters), detail, PATCH, soft-archive; audit in transaction; source validated | `admin-completion-ambulances.test.ts` (12 tests incl. verification reset) | FIXED |
| PIA-06 | P1 | API / chambers | Create-only chamber API, no overlap/primary rules (Admin F-10, BE F-14) | `admin-chambers*.ts`, `admin-chamber-rules.ts` | `PATCH` (atomic slot replacement) and `DELETE` (deactivate), overlap → 400, single primary per doctor | `admin-completion-chambers.test.ts` | FIXED (policy decisions listed in Section 22) |
| PIA-07 | P2 | API / catalogs | No specialty/test detail or edit (Admin F-14) | `admin-catalog.{routes,service}.ts` | `GET`/`PATCH` for both; slug immutable; scope checked before existence | `admin-completion-catalog.test.ts` | FIXED (no archive: no column) |
| PIA-08 | P1/P2 | API / admin lists | Lists accepted only `page/limit`, returned raw rows incl. `deletedBy`/`isSample`; UI filtered in memory (Admin F-05, F-19 partial) | `admin-doctors-read.service.ts`, `admin-facilities-read.service.ts`, `admin-*.routes.ts` | Server filters, typed items, `ILIKE` escaping | `admin-completion-reads.test.ts`, `like.test.ts` | FIXED |
| PIA-09 | P2 | API / admin mutations | Create/update responses returned raw DB rows typed `z.unknown()` (independent review P2-1) | `admin-response.ts`, `admin-{doctors,facilities,chambers}.service.ts` | `toAdminRecord` strips `deletedAt`, `deletedBy`, `isSample`, `locationId` | `pre-integration-hardening.test.ts` | FIXED (OpenAPI still `z.unknown()` for these bodies: tracked) |
| PIA-10 | P2 | API / provenance | A verified ambulance or chamber stayed "verified" after a fare/phone/fee/schedule edit (review P2-2; BR-003/BR-004) | `admin-ambulances.service.ts`, `admin-chambers-update.service.ts` | `VERIFIED` → `NEEDS_REVERIFICATION` (ambulance); `lastVerifiedAt` cleared (chamber) on material change | `admin-completion-ambulances.test.ts` (verified vs pending) | FIXED |
| PIA-11 | P2 | API / me | No way to know a user's scoped delegations (Admin F-02 part) | `users.{service,controller}.ts`, `user.validator.ts`, `user.type.ts`, `index.ts` | Optional `delegations[]` in `MeUserDto` (additive) | `pre-integration-hardening.test.ts`; `auth-transport.test.ts` updated for the extra query | FIXED (dashboard policy open) |
| PIA-12 | P3 | Contracts | `googleMapsUrl` accepted any http(s) URL | `common.validator.ts`, `admin-directory.validator.ts` | `GoogleMapsUrlSchema` / `isGoogleMapsUrl` | `packages/contracts/tests/maps-url.test.ts` | FIXED (legacy response schemas and contribution payloads still accept any http(s)) |
| PIA-13 | P3 | API / search | `ILIKE` wildcards `% _ \` unescaped in 6 of 7 list endpoints | `facilities`, `tests`, `doctors`, `ambulances` services; `utils/like.ts` | `escapeLikePattern` at every pattern site | `pre-integration-hardening.test.ts`, `like.test.ts` | FIXED |
| PIA-14 | P2 | API / seed | Seed refused only literal `production` (DB-09 part) | `apps/api/src/db/seed.ts` | Allowlist `development`/`test`/`local` | Review (not executable without a DB) | FIXED (idempotency and `isSample` coverage still open) |
| PIA-15 | P1 | Web / login | Any Google sign-in error fell through to a fake demo sign-in (Web F-05) | `apps/web/components/auth/login-card-client.tsx` | Production builds show an error; demo only outside production (mock phase) | lint/typecheck/build; **no browser test run** | FIXED (remaining demo-auth removal is integration) |
| PIA-16 | P2 | Web+Admin / config | `NEXT_PUBLIC_API_URL` silently defaulted to localhost in production builds; no `.env.example` | `apps/{web,admin}/lib/auth-client.ts`, `.env.example` | Production never falls back to localhost; env example with same-site note | typecheck/build | FIXED |
| PIA-17 | P3 | Admin / a11y | Search input and filter selects had no accessible name (V-10) | `apps/admin/components/shared/admin-toolbar.tsx` | `aria-label`s | typecheck/lint | FIXED (button 36px target size is a design decision) |
| PIA-18 | P3 | Web+Admin / copy | Dead `/complaints` mock entries and copy pointing at a removed module (Web F-22, Admin F-24) | `home.mock.ts`, `hospital.mock.ts`, `*.type.ts`, login card/page, Admin reviews/profile pages | Removed unrendered entries; corrected copy | typecheck/build | FIXED |
| PIA-19 | P1 | Governance | Rules/agents/docs contradicted the repository (backend forbidden, Phase 04B, CI, complaints, fonts, envelope); no backend/DB rules, skills or agent (config audit) | `.agents/**`, `AGENTS.md`, `README.md`, `PROJECT_CONTEXT.md`, `PROJECT_ROADMAP.md`, `CONTRIBUTING.md`, `docs/**` | Corrections, rules 18/19, 3 skills, `backend-engineer`, ADR-0002 | All relative Markdown links in changed/new docs resolve (script run); `git diff --check` | FIXED |
| PIA-20 | P2 | Docs | Table count 31 vs 32, API registry missing routes, mapping table stale | `docs/backend/*` | Counts, 12 routes, readiness cells | Link check | FIXED |

---

## 20. Created, Modified, and Removed Files

### Created (37)

- `.agents/agents/backend-engineer.md`
- `.agents/rules/18-backend-architecture.md`
- `.agents/rules/19-database-migrations.md`
- `.agents/skills/backend-api-development/SKILL.md`
- `.agents/skills/database-migrations/SKILL.md`
- `.agents/skills/release-readiness/SKILL.md`
- `apps/admin/.env.example`
- `apps/api/src/modules/admin/directory/admin-ambulances.routes.ts`
- `apps/api/src/modules/admin/directory/admin-ambulances.service.ts`
- `apps/api/src/modules/admin/directory/admin-catalog.routes.ts`
- `apps/api/src/modules/admin/directory/admin-catalog.service.ts`
- `apps/api/src/modules/admin/directory/admin-chamber-rules.ts`
- `apps/api/src/modules/admin/directory/admin-chambers-read.service.ts`
- `apps/api/src/modules/admin/directory/admin-chambers-update.service.ts`
- `apps/api/src/modules/admin/directory/admin-directory-detail.routes.ts`
- `apps/api/src/modules/admin/directory/admin-directory-guards.ts`
- `apps/api/src/modules/admin/directory/admin-doctors-read.service.ts`
- `apps/api/src/modules/admin/directory/admin-facilities-read.service.ts`
- `apps/api/src/modules/admin/directory/admin-response.ts`
- `apps/api/src/utils/like.ts`
- `apps/api/tests/admin-completion-ambulances.test.ts`
- `apps/api/tests/admin-completion-catalog.test.ts`
- `apps/api/tests/admin-completion-chambers.test.ts`
- `apps/api/tests/admin-completion-openapi.test.ts`
- `apps/api/tests/admin-completion-reads.test.ts`
- `apps/api/tests/helpers/admin-session.ts`
- `apps/api/tests/like.test.ts`
- `apps/api/tests/pre-integration-hardening.test.ts`
- `apps/web/.env.example`
- `docs/adr/ADR-0002-backend-stack.md`
- `docs/audits/PRE_INTEGRATION_AUDIT.md`
- `packages/api-client/src/admin-directory.ts`
- `packages/api-client/src/admin-envelope.ts`
- `packages/api-client/tests/admin-directory-client.test.ts`
- `packages/api-client/tests/directory-client.test.ts`
- `packages/contracts/src/validators/admin-directory-read.validator.ts`
- `packages/contracts/tests/maps-url.test.ts`

### Modified (82)

- `.agents/ORCHESTRATION.md`
- `.agents/README.md`
- `.agents/agents/architect.md`
- `.agents/agents/healthcare-data-verifier.md`
- `.agents/agents/reviewer.md`
- `.agents/agents/security-reviewer.md`
- `.agents/agents/verifier.md`
- `.agents/rules/00-overview.md`
- `.agents/rules/01-folder-structure.md`
- `.agents/rules/02-naming-conventions.md`
- `.agents/rules/04-validation-zod.md`
- `.agents/rules/05-design-system-tokens.md`
- `.agents/rules/06-api-contracts.md`
- `.agents/rules/07-security-privacy.md`
- `.agents/rules/08-state-management.md`
- `.agents/rules/11-error-formatting-env.md`
- `.agents/rules/12-git-workflow.md`
- `.agents/rules/13-healthcare-data-moderation.md`
- `.agents/rules/14-testing-qa.md`
- `.agents/rules/15-agent-orchestration.md`
- `.agents/rules/16-accessibility-responsive.md`
- `.agents/rules/17-monorepo-boundaries.md`
- `.agents/skills/api-contracts/SKILL.md`
- `.agents/skills/content-moderation/SKILL.md`
- `.agents/skills/git-commit/references/examples.md`
- `.agents/skills/security-audit/SKILL.md`
- `AGENTS.md`
- `CONTRIBUTING.md`
- `DEVELOPMENT_PROGRESS.md`
- `PROJECT_CONTEXT.md`
- `PROJECT_ROADMAP.md`
- `README.md`
- `apps/admin/app/profile/page.tsx`
- `apps/admin/components/shared/admin-toolbar.tsx`
- `apps/admin/lib/auth-client.ts`
- `apps/api/src/db/seed.ts`
- `apps/api/src/lib/auth/auth.config.ts`
- `apps/api/src/lib/auth/auth.ts`
- `apps/api/src/modules/admin/directory/admin-chambers.routes.ts`
- `apps/api/src/modules/admin/directory/admin-chambers.service.ts`
- `apps/api/src/modules/admin/directory/admin-doctors.routes.ts`
- `apps/api/src/modules/admin/directory/admin-doctors.service.ts`
- `apps/api/src/modules/admin/directory/admin-facilities.routes.ts`
- `apps/api/src/modules/admin/directory/admin-facilities.service.ts`
- `apps/api/src/modules/admin/routes.ts`
- `apps/api/src/modules/ambulances/ambulances.service.ts`
- `apps/api/src/modules/doctors/doctors.controller.ts`
- `apps/api/src/modules/doctors/doctors.repository.ts`
- `apps/api/src/modules/doctors/doctors.service.ts`
- `apps/api/src/modules/facilities/facilities.service.ts`
- `apps/api/src/modules/tests/tests.service.ts`
- `apps/api/src/modules/users/users.controller.ts`
- `apps/api/src/modules/users/users.service.ts`
- `apps/api/tests/auth-transport.test.ts`
- `apps/web/app/(main)/login/page.tsx`
- `apps/web/components/auth/login-card-client.tsx`
- `apps/web/lib/auth-client.ts`
- `apps/web/mocks/home.mock.ts`
- `apps/web/mocks/hospital.mock.ts`
- `apps/web/types/home.type.ts`
- `apps/web/types/hospital.type.ts`
- `docs/04-engineering/AGENTIC_FOUNDATION_QUALITY_REPORT.md`
- `docs/04-engineering/AGENT_MIGRATION_INVENTORY.md`
- `docs/04-engineering/MONOREPO_ARCHITECTURE.md`
- `docs/04-engineering/README.md`
- `docs/README.md`
- `docs/adr/README.md`
- `docs/backend/API_ROUTES.md`
- `docs/backend/ARCHITECTURE.md`
- `docs/backend/DATABASE_SCHEMA.md`
- `docs/backend/DEVELOPMENT_PROGRESS.md`
- `docs/backend/ER_DIAGRAM.md`
- `docs/backend/FRONTEND_API_MAPPING.md`
- `docs/backend/MODULE_MAP.md`
- `packages/api-client/src/admin.ts`
- `packages/api-client/src/directory.ts`
- `packages/contracts/src/index.ts`
- `packages/contracts/src/types/admin.type.ts`
- `packages/contracts/src/types/user.type.ts`
- `packages/contracts/src/validators/admin-directory.validator.ts`
- `packages/contracts/src/validators/common.validator.ts`
- `packages/contracts/src/validators/user.validator.ts`

### Removed (0)

_none_

No file was deleted. `.env`, `.dev.vars` and other ignored files were not touched. Nothing is committed: all of the above is uncommitted work on branch `chore/pre-integration-audit`.

---

## 21. Test, Lint, Type-check, and Build Results

All commands were run from the repository root **after the last code edit**, with turbo cache bypassed (`-- --force`) for lint, typecheck, test and build.

| Check | Command | Result |
|---|---|---|
| Format | `npm run format:check` | **PASS** (after `prettier --write` on new files) |
| Lint | `npm run lint -- --force` | **PASS** — 8/8 tasks, 0 cached |
| Typecheck | `npm run typecheck -- --force` (root config + 8 workspaces) | **PASS** — 8/8 tasks, 0 cached |
| Tests | `npm test -- --force` | **PASS** — 6/6 tasks, 0 cached. `@arogdisha/api` 24 files / **158** tests (baseline 17 / 94); `@arogdisha/contracts` 2 / **11** (baseline 8); `@arogdisha/api-client` 4 / **13** (baseline 4); `@arogdisha/ui` 5; `@arogdisha/utils` 3; `@arogdisha/mock-api` 1 |
| Build | `npm run build -- --force` | **PASS** — 3/3 tasks, 0 cached (Web and Admin ViNext builds, API Wrangler dry-run). Warning: Wrangler needs `--env` for multi-environment configs |
| Migration check | `npm run db:check` (apps/api) | **PASS** ("Everything's fine") — checks migration metadata consistency only; no database connection |
| Dependency audit | `npm audit --omit=dev` | 8 moderate / 0 high / 0 critical (unchanged; exit 1 by npm convention) |
| Whitespace | `git diff --check` | clean |

Not run, with reasons: live Google OAuth; any test against a real PostgreSQL (none available); migration apply (`db:migrate`); browser-based UI, responsive and accessibility checks (not run in this phase; the compliance audit was static); Web/Admin unit tests (no test scripts exist); Cloudflare deployment (explicitly out of scope).

---

## 22. Remaining Risks and Limitations

IDs reference the appendices. "Gates" says what the item blocks.

| ID | Sev | Risk | Needs | Gates |
|---|---|---|---|---|
| R-01 | P1 | No rate limiting / anti-bot / CI; `verifyTurnstile` unused (BE F-02) | Edge rate-limit rules + Turnstile on public writes; CI decision | Staging/production, public write flows |
| R-02 | P1 | Public review author name is the live Google display name (BE F-03, DB-16) | Product decision (initials, pseudonym or snapshot at submit) | Review integration |
| R-03 | P1 | Same Hyperdrive id and R2 bucket in default/staging/production; default block is `APP_ENV=development` (BE F-04, DB-04) | Owner confirms placeholders; separate resources per environment | Any deployment |
| R-04 | P1 | Contribution approval handles ~12 of 30 submit keys; new-record, ambulance, emergency, chamber, blood-bank-fee proposals always 409 on approve (BE F-10, DB-14, Web F-03) | Product decision on supported correction scope; per-target payload validation at submit | Contribute/corrections flows |
| R-05 | P1 | Five contribute forms, the corrections flow and the review form do not map to `POST /contributions` / `POST /reviews` (Web F-01, F-02, F-04) | Contract decision for payload shape, then Web adapters | Contribute/corrections/reviews |
| R-06 | P1 | Web session wiring (navbar, logout, account guard, 401 handling) and Admin guard/session bootstrap/role-filtered nav are absent (Web F-05/F-06/F-08, Admin F-01) | First integration task | Any authenticated page |
| R-07 | P1 | Nothing has run against a real PostgreSQL; all DB tests mock `pg.Client` (DB-05, BE F-13, review P2-3) | Isolated Postgres in CI/local, integration tests for transactions, constraints and locks | Production claim |
| R-08 | P1 | `moderation_decisions` write-only: contributors never see revision reasons (DB-01) | Read model/endpoint in `/me/contributions` | Contribution UX |
| R-09 | P1 | No Admin write APIs for hospital departments, fees, visitor steps, blood-bank service fees, facility services, emergency update/archive (DB-02, Admin F-11) | Scope decision + schema work | Hospital/blood-bank editors, emergency page |
| R-10 | P1 | Verification stamps never written for chambers/hospital fees/blood-bank services (always stale); no verification queue; VERIFIER flow unbuildable (DB-03, Admin F-07) | Scope decision + API | Verification page |
| R-11 | P2 | Recommended additive migrations not applied (Section 9) | Isolated DB | Data integrity |
| R-12 | P2 | Envelope/bilingual-message decision (rule 06 open decision) | Owner | Contract freeze |
| R-13 | P2 | Pharmacy mock phone/licence data attributed to DGDA/Social Bangla cannot be verified (V-04) | Owner confirms provenance or replaces with clearly fictional data | Public pilot |
| R-14 | P2 | Web/Admin have no tests; Web/Admin types duplicate contracts (V-01, V-02) | Adopt contract types during integration; add adapter tests | Integration quality |
| R-15 | P2 | Delegated moderators are denied `/admin/dashboard`; dashboard counts are global (Admin F-02) | Decision | Admin shell |
| R-16 | P2 | Doctor/facility `PATCH` has no `expectedVersion`; admin edits keep `VERIFIED` (DB-11); two policy choices in new endpoints (below) | Decision | Admin editing |
| R-17 | P3 | New-code P3 items from the independent review (primary+inactive chamber, duplicate audit row on repeated chamber DELETE, orphan `locations` rows, `PATCH ambulance` can set ARCHIVED without `deletedAt`, CORS denylist vs auth allowlist, `PATCH /me` omits `delegations`) | Backlog | — |
| R-18 | P3 | Files over 250 lines (Section 7) | Split | — |

**Policy choices made inside the new endpoints that you may want to reverse:** a second primary chamber demotes the others instead of returning 409; overlapping active slots return 400 (touching slots allowed), which also makes the existing `POST /chambers` stricter; chamber `DELETE` is a deactivation (`isActive=false`) because there is no `deletedAt`; ambulance/chamber `PATCH` return 400 for a non-existent `sourceId` (sibling routes surface a 500).

---

## 23. Final Integration Readiness Decision

### Final status: `CONDITIONALLY_READY`

`READY_FOR_API_INTEGRATION` is withheld because unresolved integration-blocking issues remain (R-04, R-05, R-08–R-10 for write flows; R-01–R-03, R-07 for deployment).

**May start now (no unresolved blocker):** public directory reads (home, search, hospital, doctors, clinics, blood banks, pharmacies, ambulances, tests, emergency, specialties, upazilas) using `@arogdisha/api-client` with the corrected parameter names; Better Auth sign-in/session and `GET /me`; owner-scoped reads of reviews/contributions; Admin reads and edits for doctors, chambers, facilities, ambulances, specialties, medical tests, test prices (with `expectedVersion`), users/roles/delegations, audit log, and the review/contribution moderation queues and decisions.

**Must be resolved first:**
1. Before **review / contribute / corrections** integration: R-02, R-04, R-05 (decisions on author display, contribution payload shape and approval scope).
2. Before the **hospital/blood-bank editors, emergency and verification pages**: R-09, R-10 (scope and write APIs).
3. Before **any staging or production deployment**: R-01, R-03, R-07, plus live Google OAuth and same-site topology verification.

### Final gate checklist

| Gate | Result | Evidence |
|---|---|---|
| Appropriate backend rules exist | ✅ | Rules 18, 19; rule 06/07/14 updated |
| Appropriate skills and agent configurations exist | ✅ (files exist) / ⚠️ not natively discoverable in Claude Code | `.agents/README.md`; Section 6 |
| Source code follows applicable project instructions | ⚠️ partial | Violations registered (Section 7, Appendix E §5): contract duplication, 250-line exceptions, demo auth |
| Backend architecture verified | ✅ | Appendix C, F |
| Database schema and migrations verified | ⚠️ statically only | Snapshot diff clean; never applied to a real database |
| All existing Web routes audited | ✅ | 37 pages + shell, Section 10/12.1 |
| All existing Admin routes audited | ✅ | 35 pages + shell, Section 11/12.2 |
| All required frontend data operations mapped | ✅ | Matrices: 104 Web and 120 Admin rows |
| Required backend APIs exist and are tested | ❌ not complete | R-04, R-09, R-10 |
| Frontend and backend contracts compatible | ❌ not complete | Section 13; Appendices A/B |
| Authentication and authorization verified | ⚠️ backend ✅ (tests + independent review); Admin frontend guard ❌; live OAuth not run | Section 15 |
| Critical security issues resolved | ✅ no P0 found; ⚠️ P1s R-01–R-03 remain open | Section 16 |
| Important business workflows tested | ⚠️ with mocked DB only | Section 14 |
| Type checking passes | ✅ | Section 21 |
| Applicable lint checks pass | ✅ | Section 21 |
| Applicable tests pass | ✅ (API 158, contracts 11, api-client 13, ui 5, utils 3, mock-api 1) | Section 21 |
| Production builds succeed | ✅ | Section 21 |
| Remaining risks documented | ✅ | Section 22 |
| Consolidated audit report completed | ✅ | This file |

Passing builds are **not** treated as evidence of production readiness.

---

## 24. Recommended Next Integration Steps

1. **Owner decisions (one short meeting):** author display on reviews (R-02); contribution payload shape and approval scope (R-04/R-05); bilingual/envelope question (R-12); Hyperdrive/R2/environment ids (R-03); whether to re-add CI; whether the delegated-moderator dashboard is required; pharmacy sample data provenance (R-13).
2. **Stand up an isolated PostgreSQL** (local container or a Neon branch), apply migrations 0000–0002, run the recommended additive migration set (Section 9), and add real-database integration tests for moderation, price history, review uniqueness and delegation scope (R-07).
3. **Integration order:** (a) shared client setup + session provider + Admin guard (R-06); (b) public directory reads with contract-derived types and error/empty/loading states; (c) `/me`, account reviews/contributions; (d) Admin reads/edits already covered; (e) write flows after step 1; (f) remove demo auth and unused mock paths only after each page is wired.
4. **Edge protections** before opening writes publicly: Cloudflare rate-limit rules, Turnstile on anonymous-reachable writes, separate staging resources (R-01, R-03).
5. **Add Web/Admin adapter tests** (mappers from contract DTOs to view models) and keep contract tests green on every contract change.
6. Run `release-readiness` (`.agents/skills/release-readiness/SKILL.md`) as the checklist for the integration PRs and the first deployment.

---

# Appendices — Raw audit evidence

The appendices are the unedited findings of the read-only audits (line numbers refer to the working tree at the time of audit, before this phase's edits; some findings were fixed afterwards, see Section 19).

## Appendix A — Web coverage findings and notes

#### 2. Findings (every non-READY row, grouped; severity P0-P3)

Fix owner key: **BE** = apps/api, **CT** = packages/contracts, **AC** = packages/api-client, **WEB** = apps/web. No P0 found.

##### P1 (blocks correct integration or is a security/integrity defect)

**F-01 (P1, CONTRACT_MISMATCH) Review submission form cannot be posted to `POST /reviews`.**
Evidence: `apps/web/validators/review.validator.ts:3-18` fields `rating, authorName, visitContext, comment(min 5)`; contract `packages/contracts/src/validators/community.validator.ts:32-48` is `.strict()` and requires `targetType`, `targetId` (uuid), `comment` 10..1000, `visitContext` <=160, and does NOT allow `authorName` (author is `users.name`, `reviews.repository.ts:75,99`). `ReviewSubmissionForm({onClose})` receives no target (`components/shared/review-submission-form.tsx:28-30`, `public-reviews-section.tsx:77-79`). Backend also returns 409 on a second review by the same user for the same target (`review-submission.service.ts:36`) and 404 for unpublished targets.
Fix (WEB, minimal): drop `authorName` input (show signed-in name read-only); thread `targetType` (`doctor|clinic_diagnostic|blood_bank`) + `targetId` (UUID from the detail response) into the section; align `comment` min 10/max 1000 and `visitContext` max 160 using `ReviewSubmissionSchema` from `@arogdisha/contracts` instead of a local copy; handle 401->/login?next, 409 (already reviewed), 400 details. Public list/summary: use `GET /reviews` + `GET /reviews/summary` (map `publishedAt` -> label; `visitContext` nullable -> hide badge).

**F-02 (P1, CONTRACT_MISMATCH/MISSING) None of the five contribution forms map onto the `POST /contributions` payload.**
Evidence: payload is a flat record of <=25 keys with scalar/`string[]` values and an allowlist (`apps/api/src/modules/contributions/contributions.validation.ts:33-64`; value types `community.validator.ts:92-98`); the allowlist is global, not per category. Web fields (`validators/contribute.validator.ts:15-45`, `components/contribute/facility-base-fields.tsx`):
 - rename: `doctorName->fullName`, `bmdcNumber->bmdcRegistration`, `designation->workplace`, `specialty->specialties:[slug]`, `licenseNumber|dgdaLicense->licenseNo`, `upazila->upazilaSlug`, `mapsUrl->googleMapsUrl`, `weeklyHours->openingHours`, `sourceText->sourceNote (<=300; UI has no max)`, category `blood-bank->blood_bank`.
 - no allowlist key (400 `অনুমোদিত নয় এমন ফিল্ড`): `serviceType`, `designation`(only via rename), `photoSource`, `consent` (client-only, must not be sent), `contactAndHours`, `publishedFareOrContact` (each merges two facts; split into `phonePrimary`+`openingHours`, and `publishedFareBdt`+`phonePrimary`), `chambers[i].*`, service-fee rows.
 - unsupported structures: multiple doctor chambers (`facilityId, weekdays, start/end, serialPhone, visitFee, note`) and the repeating service-fee list cannot be represented (flat record). Chamber facility select uses fake slugs (`mocks/contribute.mock.ts:78-83`) while chambers need facility UUIDs.
 - missing UI field: ambulance `vehicleType` (allowlisted) is not collected.
 - `lib/contribute-action.ts:10-38` and `actions/contribute.action.ts` are stubs; they are not `"use server"` and must call the API from the browser (session cookie is host-only on the API origin).
Fix: CT+BE decide the minimal representation: either (a) add a small, versioned chamber/service-fee shape to the allowlist (e.g. `chambers` as JSON string <=1000 chars is too small; prefer one contribution per chamber/fee with `targetEntityId` of the parent) or (b) cut chamber/fee collection from the first integration and keep only top-level fields. WEB: add a `toContributionPayload(category, formValues)` mapper in one place (rename + split fields) and validate with `ContributionSubmissionSchema`.

**F-03 (P1, CONTRACT_MISMATCH, BE) A new-entity contribution can never be approved.**
`applyContributionRevision` throws `unsupportedRevision()` (409) when `targetEntityId` is null or target type is `ambulance`/`emergency_contact` (`contribution-approval.service.ts:59-63,153`). So every "new doctor/clinic/blood bank/pharmacy/ambulance" submitted from `/contribute/*` can only be rejected/needs-revision from the admin queue; nothing creates the directory record. Moderators must re-key via `/admin/*` CRUD and cannot mark the contribution APPROVED.
Fix (BE, minimal): on APPROVED with no target, either create the DRAFT record from the allowlisted fields (status DRAFT, then publish via admin) or add an explicit "mark approved as handled (created manually)" decision path; ambulance corrections need a patch schema too (only doctor, facility types, test_price are applied, `:66-151`).

**F-04 (P1, CONTRACT_MISMATCH/PARTIAL, WEB+BE) Corrections flow cannot satisfy the "target UUID" rule.**
`ContributionSubmissionSchema.superRefine` rejects `correction` without `targetEntityType`+`targetEntityId` (`community.validator.ts:117-130`). The UI is slug/mock based (`lib/correction-lookup.ts`), the quick form accepts a free-typed `targetName` (`correction-form.tsx:213`), and the test-price link carries only the catalog slug (`test-price-table.tsx:131-137`) while the only valid `test_price` target is the price-row id (`TestPriceComparisonRowSchema.id`). Hospital target is hard-coded slug `thakurgaon-general-hospital` (`correction-lookup.ts:39`) instead of `GET /hospital` id. Web `type` values `blood-bank|clinic|test-price` must map to `blood_bank|clinic_diagnostic|test_price`. Field keys (`fee, phone, schedule, address, services, other`, `constants/correction.constant.ts`) have no one-to-one allowlist key (e.g. doctor fee -> `visitFeeBdt`, phone -> `serialPhone`|`phonePrimary`, schedule -> `scheduleNote`|`openingHours`, test-price fee -> `priceBdt`). `previousValue` has no field (`explanation` is the only free-text allowlist key besides `title`). Applying on approval only supports doctor `{fullName,degrees,bmdcRegistration,workplace}`, facility `{name,phonePrimary,phoneSecondary,email,overview,openingHours,dghsCode,licenseNo}`, test_price `{priceBdt}` + `sourceId` (`contribution-approval.service.ts:20-50`); `address`, `googleMapsUrl`, `visitFeeBdt`, `serialPhone`, `scheduleNote`, `vehicleType`, `publishedFareBdt` are accepted at submit (allowlist) but approval returns 409 `এই প্রস্তাব সরাসরি প্রকাশযোগ্য নয়`.
Fix: WEB: drive the form from an entity picked by slug (resolve UUID via the detail endpoint) or by `GET /search?q=&type=`; pass `priceId` in the test-price link; add a `correctionFieldToPayloadKey(type, field)` map; send `sourceNote`=source text and previous value inside `explanation`. BE: either narrow the submit-time allowlist to what approval can apply or extend `applyContributionRevision` for address/map/fee/phone/schedule fields so users are not told "submitted" for changes that can never be applied.

**F-05 (P1, SECURITY_ISSUE, WEB) Fake sign-in on failure.**
`apps/web/components/auth/login-card-client.tsx:43-46`: `catch { signInDemoUser(); router.push("/account") }` stores a fake identity in localStorage whenever `authClient.signIn.social` throws (API down, CORS, network). After integration a user would believe they are signed in while every API call returns 401. Also stale demo state masks real session state (`:21`).
Fix (WEB): delete the demo fallback; show the existing error `FormAlert` in the catch; remove `lib/demo-auth.ts`, `hooks/use-demo-auth.ts` and `DEMO_ACCOUNT_USER` from the auth path when wiring (mock data layer for directories stays).

**F-06 (P1, SECURITY_ISSUE, WEB) Logout never ends the server session; navbar and account never read the real session.**
`components/account/account-shell.tsx:31-34`, `account-settings-client.tsx:15-18`, `components/shared/public-navbar.tsx:51-55` call only `signOutDemoUser()`; only the login card calls `authClient.signOut()` (`login-card-client.tsx:50-58`). Navbar user state is `useDemoAuth()` (`public-navbar.tsx:44`), so after a real Google login the header still shows "লগইন" and the user cannot log out from header/account (Better Auth session cookie stays valid up to 30 days, `auth.ts:133-139`).
Fix (WEB): one shared `useAuthSession()` wrapper over `authClient.useSession()`; all three logout handlers call `await authClient.signOut()` then navigate; navbar uses the same hook.

**F-07 (P1, CONTRACT_MISMATCH, AC) `@arogdisha/api-client` sends wrong query param names, so filters/search silently do nothing.**
`packages/api-client/src/directory.ts:71` `DirectoryListParams.search` is serialized as `?search=`; every list endpoint accepts `q` (Zod strips unknown keys, no error). `DoctorListParams.weekday` (`:80`) must be `day`. `sort`/`order` are passed to endpoints with no sort (clinics, blood-banks, pharmacies) and `sort` is a free `string` although invalid values return 400. `getHospitalContacts` is missing (route exists `hospital.routes.ts:88-98`). `getHospitalDoctors({page,limit})` (`:118-122`) is accepted by the client but the route ignores query (`hospital.routes.ts:74-87`, controller `hospital.controller.ts:64-76` always page 1/limit 20). `getTestPrices` params type lacks `facilityId`.
Fix (AC): rename `search`->`q`, `weekday`->`day`, type `sort` per endpoint as literal unions, add `getHospitalContacts`, `getPublicReviewById`; (BE) give `/hospital/doctors` a `paginationQuerySchema`.

##### P2

**F-08 (P2, SECURITY_ISSUE, WEB) No auth gating or 401 handling on any write/account page.** No `authClient`/`useSession` use outside the login card (`grep` over app/components/hooks/lib/actions), no middleware. `/account*` renders demo identity (`DEMO_ACCOUNT_USER`, `mocks/account.mock.ts:21-24`) to anonymous visitors; `/contribute/*`, `/corrections`, review form render without a sign-in prompt although the API requires a session (`reviews.routes.ts:35`, `contributions.routes.ts:30`). Fix (WEB): a small `RequireSession` client wrapper (redirect to `/login?next=<path>` using `getSafeRedirectPath`, already supported by the login page) plus an api-client 401 interceptor.

**F-09 (P2, MISSING/PARTIAL/CONTRACT_MISMATCH, WEB+BE+CT) Doctors directory/profile UI offers filters/fields the API does not provide.**
 - multi-select specialty vs single `specialty` slug; "অন্যান্য উপজেলা" area; info-type filters; sort `specialty` -> 400 (`doctors.validation.ts:7-17`, `utils/query.ts:13-24`).
 - list item `DoctorSummary` has no primary chamber/upazila/schedule/rating flags, so cards (`chamberName`, `ratingLabel`, `hasChamberInfo`, `hasPublishedSchedule`) need extra calls (N+1 on `/doctors/{id}/chambers`, `/reviews/summary`).
 - `imageUrl` exists in the contract but is never selected/returned (`doctors.repository.ts:143-155`); local mock images (`mocks/doctor.mock.ts imageSrc`) cannot come from the API.
 - hard-coded specialty options include slugs absent from seed (ophthalmology, surgery).
 Fix: WEB: populate filter options from `GET /specialties` and `GET /upazilas`; limit UI to what exists (single specialty, single upazila, sort name, optional `day` filter which the API supports but the UI lacks). CT+BE (optional, small): add `{primaryChamberName, upazilaSlugs, hasPublishedSchedule, averageRating, reviewCount}` to `DoctorSummarySchema` or accept the N+1.

**F-10 (P2, MISSING/CONTRACT_MISMATCH, WEB+BE) Clinics directory.** No service/category, published-price, verified or sort params exist (`clinics.validation.ts:4-9`); list item has no `category`, image, `serviceKeys` (`directory.validator.ts:58-79`); web uses mock `id` where API needs `slug`, detail `generateStaticParams` is mock-derived (`app/(main)/clinics/[slug]/page.tsx:17-19`). Fix: WEB hide unsupported filters or BE add optional `service`, `hasPrice`, `verificationStatus`, `sort(name)` (all trivial SQL); WEB switch to slug.

**F-11 (P2, MISSING, WEB+BE) Blood banks.** Subtype filter (transfusion-center vs blood-bank) has no backing column (`mocks/blood-bank.mock.ts:24-27`); list item has no rating; "অন্যান্য উপজেলা" needs multi-upazila. `termsAndConditions` has no field (keep static). Fix: remove subtype filter or add a nullable `subtype`/service key; use `/reviews/summary` for rating text.

**F-12 (P2, CONTRACT_MISMATCH, WEB) Pharmacies.** Area options omit `haripur` (`mocks/pharmacy.mock.ts:3-9`, `types/pharmacy.type.ts:1`); card shows `address` and `licenseNo` but list item lacks both (`pharmacy-directory-card.tsx:26-29`) - use `dghsCode`/derive from detail or add `address` to `PublicFacilityListItemSchema` (CT+BE, small); hours/phone-published filters have no server support (`hasPublishedHours` only from detail).

**F-13 (P2, CONTRACT_MISMATCH, WEB) Ambulances.** Mock list mixes real ambulance services with a hospital contact and national 999 (`mocks/ambulance.mock.ts:24-67`); those belong to `/hospital/contacts` and `/emergency/contacts`. Info filters are client-derivable per page only. API already supports `vehicleType`, `coverageArea`, `sort(name|fare|verified)`; no endpoint lists distinct vehicle types (UI needs free text or a BE addition).

**F-14 (P2, PARTIAL/CONTRACT_MISMATCH, WEB) Tests.** (a) `/test-prices?q=` ignored by the page (hero quick links broken even today); (b) API list paginated (default 20, max 100) while UI groups all (`test-directory-client.tsx:22-43`); (c) UI `fullName`,`keywords` not in `MedicalTestCatalogItemSchema` (`common.validator.ts:45-53`); (d) price rows: `upazila` is name, UI keys on slug `areaKey` -> filter server-side with `upazila=` instead; (e) `priceBdt` strings (`"450.00"`) vs UI numbers; (f) two calls needed (slug->id->prices).

**F-15 (P2, CONTRACT_MISMATCH, WEB) Search page.** UI ids `diagnostic`,`blood-bank` vs API `clinic_diagnostic`,`blood_bank`; empty `q` returns 400; `area=all` must be omitted; results carry no `href` (derive: hospital `/hospitals`, clinic_diagnostic `/clinics/{slug}`, doctor `/doctors/{slug}`, test `/test-prices/{slug}`, blood_bank `/blood-banks/{slug}`, pharmacy `/pharmacies/{slug}`, ambulance `/ambulances/{slug}`, emergency `/emergency`); default `limit` 10 and slicing (`search.service.ts` `results.slice(0, limit)`) means facility matches crowd out doctors/tests on the "all" tab -> request `limit=30`; no pagination.

**F-16 (P2, CONTRACT_MISMATCH/PARTIAL, WEB+CT+BE) Account contributions.** Status vocab mismatch (UI lacks REJECTED, WITHDRAWN, DRAFT), dead tab (`account-contributions-client.tsx:60-67` accepts `rejected` instead of `needs-revision`), summary has no title/target name/field/previous value, detail has no moderator reason (the decision reason is stored only in moderation decisions, `moderation-decisions.service.ts`), no withdraw/edit UI, edit link points to the empty create form. Fix: CT+BE add `targetName` (and ideally `decisionReason` for NEEDS_REVISION/REJECTED) to summary/detail; WEB map statuses, fix handler, add withdraw (confirm dialog) and a prefilled edit route that sends `expectedVersion`.

**F-17 (P2, CONTRACT_MISMATCH/PARTIAL, WEB+CT+BE) Account reviews.** `MyReviewItem` has `targetType/targetId` but no name/slug, so the "targetName" column needs an extra lookup or a BE field; status vocab `PENDING|APPROVED|REJECTED` vs `pending|completed`; dead tab (`account-reviews-client.tsx:42` checks `published`); no edit/delete UI though `PATCH/DELETE /reviews/{id}` exist; rejection reason not exposed.

**F-18 (P2, CONTRACT_MISMATCH/MISSING, WEB+BE) Profile.** Form field `displayName` must be sent as `name` (strict, 2..80, `user.validator.ts:33-41`); web has no max; all current state is localStorage demo. Account deletion request: no endpoint (Better Auth `/delete-user` disabled, `auth.ts:88-92`), UI fakes success (`account-settings-client.tsx:100-118`) - either hide it or add a minimal BE request route (policy decision needed; docs defer it).

**F-19 (P2, MISSING, BE) No user-facing upload endpoint.** Contribution/correction forms collect photos/logos/proof images (`facility-base-fields.tsx:120-135`, `correction-form.tsx:253-262`) but the only upload route is admin-only (`admin-files.routes.ts:37-45`). Decide: defer uploads (remove dropzones for first integration) or add `POST /me/uploads` (R2, size/type allowlist, owner-scoped).

**F-20 (P2, BE) No rate limiting / bot protection on write routes.** `verifyTurnstile` exists but is not mounted on any route (`grep -r verifyTurnstile` only its definition) and no rate-limit code exists (`grep -ri "rate.?limit"` only env typing); BR-021 requires rate limiting for contributions/reviews/corrections (`docs/02-requirements/BUSINESS_RULES.md:27`). `POST /reviews`, `POST /contributions`, `PATCH /contributions/{id}` are open to spam by any signed-in account.

**F-21 (P2, WEB) Pagination absent on all directory pages;** API default `limit=20` (max 100), so only the first 20 doctors/clinics/etc. would show. Add a pager or "load more" using `meta.hasMore`.

**F-23 (P2, WEB) Not-found/loading states.** Soft-404 pages (HTTP 200 with inline text) in `clinics/[slug]/page.tsx:33-49`, `blood-banks/[slug]/page.tsx:44-62`, `ambulances/[slug]/page.tsx:34-53`, `test-prices/[slug]/page.tsx:34-53`; doctors and pharmacies correctly call `notFound()`. Invalid slug (not `[a-z0-9-]+`) returns API 400, which must also map to `notFound()`. `generateStaticParams` in clinics, blood-banks, ambulances, test-prices, pharmacies is derived from mocks and must be dropped/replaced when data is live. No `loading.tsx` exists anywhere.

**F-25 (P2, WEB) API client wiring.**
 - `apps/web/lib/auth-client.ts:3` and `apps/admin/lib/auth-client.ts:3`: `process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8787"`. A missing var silently points a production build at localhost; whether vinext inlines `NEXT_PUBLIC_*` into the client bundle is NOT verified (no web `.env*` file, nothing found in `apps/web/dist`). Add one `apiBaseUrl` module, throw at build/startup if unset in production.
 - No `createDirectoryClient/createCommunityClient/createAccountClient` instance exists in web (only the auth client); `packages/api-client/src/client.ts:54-63` already uses `credentials: "include"` and parses `{error:{code,message,details}}` into `ApiClientError` (good), but has no timeout/abort default and no 401 handling hook.
 - Cookie model: session cookie is host-only on the API origin with `SameSite=Lax` (`auth.ts:163-168`); the web origin must be same-site with the API (e.g. `arogdisha.org` + `api.arogdisha.org`), and the web origin must be in `CORS_ALLOWED_ORIGINS` (`wrangler.jsonc` staging/production lists `https://arogdisha.org`, `https://staging.arogdisha.org`) and `BETTER_AUTH_URL` set. Cookie writes also require the `Origin` header to be trusted (`credentials.ts:28-38`). Authenticated calls therefore must run in the browser (not in web-worker server actions, which cannot see the API cookie).
 - `ApiClientError`/`useSession` role typing: server adds `role`,`status` via `additionalFields` but the client has no `inferAdditionalFields`.

##### P3

**F-22 (P3, WEB/docs) Removed Complaints module remnants (copy and dead links only; no route/page/schema).** Verified: no `complaint` route or page under `apps/web/app`, `apps/admin/app`, `apps/api/src`; no table/column in `apps/api/drizzle/*.sql`; API tests assert absence (`apps/api/tests/phase08-community.test.ts:31`, `phase09-admin.test.ts:54`). Remnants:
 - dead links to `/complaints`: `apps/web/mocks/home.mock.ts:126,132,138` (`HOME_EXPERIENCE_TOPICS`, unused export) and `apps/web/mocks/hospital.mock.ts:135,141,147` (`experienceTopics`, not rendered) would 404.
 - stale copy: `apps/web/app/(main)/login/page.tsx:8` and `components/auth/login-card-client.tsx:78` ("মতামত, অভিযোগ ও..."), `app/(main)/help/page.tsx:7` ("অভিযোগের নির্দেশনা"), `mocks/hospital.mock.ts:39` nav label "অভিযোগ ও অভিজ্ঞতা" pointing at the corrections section, `mocks/hospital.mock.ts:92`, `mocks/hospital-guide.mock.ts:35-37`.
 - unused `COMPLAINT_CHANNELS` constant (`apps/web/constants/pages.constant.ts:44-72`, GRS/16263 references are legitimate content; the constant is just unused).
 - Admin copy referencing a non-existent "অভিযোগ ও রিপোর্ট" queue: `apps/admin/app/reviews/page.tsx:71`, `apps/admin/app/profile/page.tsx:23`, `apps/admin/components/reviews/review-moderation-detail-client.tsx:29`, `components/submissions/submission-review-client.tsx:30`.
 - stale docs: `docs/backend/ARCHITECTURE.md:5,142,152,161`, `docs/backend/DATABASE_SCHEMA.md:38,59`, `PROJECT_CONTEXT.md:61`, `AGENTS.md:80` still describe complaints.
Fix (WEB/docs, trivial): delete dead mock arrays and unused constant, reword the copy, update docs.

**F-24 (P3, WEB) Web keeps its own view types** (`apps/web/types/*.type.ts`) instead of deriving from `@arogdisha/contracts` (only `ThakurgaonUpazilaSlugSchema` is imported, `validators/contribute.validator.ts:3`); duplicated enums (`doctor.type.ts`, `search.type.ts`) are the root of F-01/F-15. Add thin mapper modules (`toDoctorCard`, `toReviewVM`, `toContributionVM`) and keep mocks behind the same VM types so the mock layer survives.

**F-26 (P3, BE/CT) Hospital page extras with no API field:** bed count/"registryFacts" (`mocks/hospital.mock.ts:19-31`), building/floor/counter fields (`buildingFields`, `hospital-visitor-guide-section.tsx:64`) - keep as static content or add optional fields to `HospitalDetailSchema`.

#### 3. Review/contribution/me endpoint contract notes (for the integration author)

- `POST /reviews` -> 201 `MyReviewItem` (`status: PENDING`); public lists show only APPROVED; `GET /reviews/me` and `GET /me/reviews` are two aliases of the same data.
- `PATCH /contributions/{id}` requires at least one of `proposedPayload|sourceNote`; `baseVersion` is only valid together with `proposedPayload`; it re-sets status to PENDING (`contributions.service.ts:121`); allowed from DRAFT, PENDING, NEEDS_REVISION only (`:28,96`). Withdraw has the same allowed set (`:178`).
- 409s to handle in UI: duplicate review, `মূল রেকর্ড ইতিমধ্যে পরিবর্তিত হয়েছে` (stale `baseVersion`), `এই অবস্থায় সম্পাদনা করা যাবে না`.
- Dates are ISO-8601 UTC (`z.iso.datetime()`); money is a string with 2 decimals; times are `HH:MM[:SS]` Dhaka; weekdays are `SAT..FRI` plus `weekdayLabelBn`.
- `403` with message `আপনার অ্যাকাউন্টটি স্থগিত করা হয়েছে।` for suspended users on every session route (`authentication.ts:49-51`).

#### 4. Complaints module check

Verified absent: no `apps/web/app/**/complaint*`, no `apps/admin/app/**/complaint*`, no `/complaints` or `/me/complaints` route in `apps/api/src/routes/v1/index.ts`, no `complaints` table in `apps/api/drizzle/*.sql` or `apps/api/src/db/schema`, no schema in `packages/contracts`. Remnants are listed in F-22 (all copy/dead mock links/docs; the two web mock arrays would 404 if ever rendered).

#### 5. Pages needing UI-state fixes for integration (only where clearly required)

| Page | Needed |
|---|---|
| all list pages (`/doctors`, `/clinics`, `/blood-banks`, `/pharmacies`, `/ambulances`, `/test-prices`, `/search`) | loading skeleton (`loading.tsx` or Suspense), error state with retry (API down / 5xx), empty state already exists, pagination/"load more" using `meta.hasMore`, debounced search + request cancellation (`AbortSignal` is supported by `createApiClient`) |
| `/doctors/[slug]`, `/clinics/[slug]`, `/blood-banks/[slug]`, `/pharmacies/[slug]`, `/ambulances/[slug]`, `/test-prices/[slug]` | real `notFound()` for 404 and for 400 invalid slug (clinics, blood banks, ambulances, test-prices currently soft-404 with HTTP 200), loading state, partial-failure handling for sub-resources (reviews, fees, prices) so one failed call does not blank the page |
| review form (doctor/clinic/blood-bank pages) | sign-in prompt for guests, submit pending/disabled state, 409 "already reviewed" message, server `details` mapped to fields, success message "pending moderation", character counters (10..1000, 160) |
| `/contribute/*`, `/corrections` | sign-in gate, pending/disabled submit, server-side field errors (`error.details` keyed by payload field), 400 allowlist error message, confirmation before leaving a dirty form, upload progress or removal of dropzones (F-19) |
| `/account`, `/account/reviews`, `/account/contributions`, `/account/settings` | auth guard + redirect, loading/empty/error states, withdraw and delete-review confirmation dialogs (`ConfirmActionDialog` already exists), optimistic-update rollback, name field max-80 validation, suspended-account (403) message |
| `/login` | handle `?error=` from Better Auth redirect, remove demo fallback (F-05), disabled button while `useSession().isPending` (exists) |
| navbar / user menu | real session state, skeleton while session loads, logout calling `authClient.signOut()` |
| `/hospitals`, `/` home | loading/error states per section so the shell renders if `/hospital` or `/home` fails |

#### 6. Counts

Matrix rows (104 meaningful actions across 43 route files + shell): READY 25, PARTIAL 30, CONTRACT_MISMATCH 21, MISSING 14,
SECURITY_ISSUE 6, NOT_REQUIRED 8. Findings: 0 P0, 7 P1 (F-01..F-07), 16 P2 (F-08..F-21, F-23, F-25), 3 P3 (F-22, F-24, F-26; F-22 is the complaints remnants list).

## Appendix B — Admin coverage: field comparisons and findings

#### Field-by-field comparisons (admin local types/forms vs contracts)

##### F1. Doctor editor vs `AdminDoctorInput/Update` (`CON/validators/admin-directory.validator.ts:33-51`)

| UI field (`ADM/components/doctors/doctor-editor-client.tsx`, `ADM/validators/admin.validator.ts:24-32`) | Contract field | Verdict |
|---|---|---|
| `fullName` (min 2) | `fullName` min 2, max 160 | OK (add max) |
| `bmdcRegistration` free text (mock value "যাচাইাধীন") | `bmdcRegistration` nullable max 60; DB unique index among non-archived (`doctors.schema.ts:62-66`) | OK, handle 409 (`errorHandler.middleware.ts:58`) |
| `specialty` single select, slug constants | `specialtyIds: uuid[]` max 10 | MISMATCH (needs uuid from `GET /admin/specialties`, multi-select) |
| `qualifications` | `degrees` (required, min 2, max 200) | rename |
| `workplace` | `workplace` max 200 | OK |
| `sourceUrl` | none on doctor (only chamber `sourceId`) | MISMATCH (no field) |
| `portrait` file | `photoFileId` uuid + `imageAlt` | needs upload-then-attach; add alt text input |
| `intent` draft/submit | `publicationStatus` DRAFT/PUBLISHED; verification set to PENDING server-side | semantic gap, product decision |
| (missing) | `imageAlt` | add field if photo used |
| Response | raw drizzle row incl. `deletedBy`, `deletedAt`, `version` (`admin-doctors.service.ts:89,154`) | no contract; add `AdminDoctorDetail` |

##### F2. Chamber card vs `AdminChamberInput` (`...:71-85`)

| UI (`doctor-chamber-editor-card.tsx`, `ADM/types/admin.type.ts:69-79`) | Contract | Verdict |
|---|---|---|
| `facilityName` free text | `facilityId` uuid nullable (must be same upazila, not archived: `admin-chambers.service.ts:30-47`) | needs facility picker (needs `directory:manage`) |
| (no field) | `chamberName` required min 2 | MISSING in UI |
| (no field) | `upazilaSlug` required | MISSING in UI |
| (none) | `address` nullable max 250 | optional |
| `days` text "শনি–বৃহস্পতি" + single `startTime`/`endTime` | `slots[]{weekday SAT..FRI, startTimeDhaka, endTimeDhaka, isActive}` max 21 | MISMATCH (expand days to slots; per-day times) |
| `feeAndPhone` single string | `visitFeeBdt` numeric string + `serialPhone` | MISMATCH (split; Bangla digits) |
| `sourceAndDate` | `sourceId` uuid (no date) | MISMATCH |
| `isPrimary` (derived by index, not editable) | `isPrimary` | not enforced unique server-side |
| `photos` (multi) | none (no chamber photo column) | no backend |

##### F3. Facility form vs `AdminFacilityInput/Update` (`...:87-115`)

| UI (`admin-facility-form.tsx`, `ADM/validators/admin.validator.ts:34-42`) | Contract | Verdict |
|---|---|---|
| `name` min 2 | `name` min 2 max 180 | OK |
| `area` slug | `upazilaSlug` enum | rename, same values |
| `address` (required min 3) | `address` nullable max 250 | OK; UI stricter |
| `registryCode` | `dghsCode` (hospital/clinic/blood bank) or `licenseNo` (pharmacy) | MISMATCH, choose per type |
| `phone` | `phonePrimary` (+`phoneSecondary`) | rename |
| `mapsUrl` | `googleMapsUrl` url (http/https), requires `address` | rename; UI does no URL validation |
| `sourceNote` required free text | `sourceId` uuid nullable | MISMATCH |
| logo, images (multiple, max 6) | none (`photoFileId` column exists but not in contract) | MISSING |
| (no field) | `facilityType` required (create only), `publicationStatus` (default DRAFT), `email`, `overview`, `openingHours` | MISSING in UI |
| Response | raw row incl. `isSample`, `deletedBy`, internal ids | no contract |

##### F4. Ambulance (form reuse) vs `AdminAmbulanceInput` (`...:160-173`, `.strict()`)
UI form sends `registryCode`, `mapsUrl`, `sourceNote`; contract has `vehicleType`, `coverageArea`, `publishedFareBdt`, `phonePrimary/Secondary`, `sourceId`. `.strict()` rejects unknown keys, so a naive adapter fails with 400.

##### F5. Test price form vs `AdminTestPriceUpsert` (`...:126-136`)
UI fields `name (test slug)`, `facilityId (constant)`, `area`, `address (=price)`, `registryCode (=date)`, `sourceNote`. Contract: `facilityId uuid`, `testId uuid`, `priceBdt` regex `^0*\d{1,10}(\.\d{1,2})?$` nullable, `method`, `unit`, `sourceId uuid` (required), `expectedVersion` (required for updates). UI lacks `method`, `unit`, `sourceId`, `expectedVersion`; "তথ্য পাওয়া যায়নি" must map to `priceBdt: null`.

##### F6. Catalog forms vs `AdminSpecialtyInput` / `AdminMedicalTestInput`
Specialty: `name`, `iconName` (UI keys `stethoscope, heart-pulse, baby, bone, brain, eye, activity, pill` are free strings; confirm web uses same keys), `description` max 300. Medical test: `category`, `name`, `shortName`, `keywords[]` (UI has no keywords). Both go through the facility mock action.

##### F7. Users/contributors vs `AdminUserSummary`
UI `ManagedUserRecord{id,name,email,accountType(public|trusted_verifier|institution_rep|admin),area,contributionsCount,accountStatus(active|suspended|blocked)}` vs contract `{id,name,email,role(5 values),status(ACTIVE|SUSPENDED),createdAt,updatedAt}`. `area`, `contributionsCount`, `blocked`, `institution_rep` have no backend equivalent.

##### F8. Review item vs `AdminReviewQueueItem` and decisions
UI `AdminReviewDetail{id,title,notice,status,statusLabel,ratingLabel,entityType,targetName,targetWebUrl,rawComment,redactedText,entityAndChamber}`. Contract `{id,targetType,targetId,rating,visitContext,comment,status,createdAt,updatedAt,publishedAt,authorName,redactedComment}`. Missing for UI: `targetName`, `targetWebUrl/slug`, chamber name, area. Decision needs `expectedUpdatedAt` (= item `updatedAt`) and `reason` (3..400).

##### F9. Contribution item vs UI `AdminSubmissionRow{title,kindLabel,changeSummary,areaKey,status,statusLabel}`
Contract provides raw `proposedPayload` record, `category`, `targetEntityType/Id`, `sourceNote`, `version` (needed as `expectedVersion`), `baseVersion`, `submittedByName`. Title/area/before values must be added server-side or joined client-side via extra reads (not possible for drafts).

##### F10. Audit item vs UI `AdminAuditLogRow{eventLabel,recordCode,actorRole,areaKey,status,statusLabel,href}`
Contract `{id,actorUserId,action,entityType,entityId,createdAt}` only. `actorRole`, `areaKey`, outcome and labels are not provided. `metadata` (reason/previous/current for user changes) exists in DB but is deliberately omitted from the DTO (`admin-audit.service.ts:50-58`).

##### Status taxonomy mapping (UI `AdminRecordStatus` to backend)

| UI status | Backend source | Mapping |
|---|---|---|
| `verified` | `verification_status = VERIFIED` | direct |
| `needs-verification` | `PENDING` or `NEEDS_REVERIFICATION` | collapses two enums, loses info |
| `registry-matched` | none (could be `VERIFIED` + source type `DGHS_REGISTRY`) | no backend equivalent |
| `pending` | review/contribution `PENDING` | direct (different enum) |
| `private` | `publication_status = DRAFT` (or ARCHIVED) | ambiguous |
| `approved` / `rejected` | review `APPROVED/REJECTED`, contribution `APPROVED/REJECTED` | direct; verification `REJECTED` also maps here |
| (absent) | contribution `NEEDS_REVISION`, `WITHDRAWN`, `DRAFT`; publication `ARCHIVED` | UI needs new labels |

#### (b) Findings for every non-READY row

No P0 found: every `/api/v1/admin/*` route sits behind `requireAuth` (`API/routes.ts:19`) and a permission/role/assert guard (moderation via service-level `assertModerator`); no unauthenticated admin data path exists. The items below are integration blockers or correctness gaps.

##### P1 (blocks real integration)

**F-01 (P1, SECURITY_ISSUE) Admin app has no authentication/authorization guard, session bootstrap, role-aware navigation or real sign-out.**
Evidence: no `middleware.ts`/`proxy.ts` in `apps/admin`; `ADM/components/shared/admin-shell.tsx:17-28` only special-cases `/login` and `/forbidden`; every nav item is shown to every user (`ADM/components/shared/admin-navigation.tsx:136-146`, items `ADM/constants/navigation.constant.ts:3-56`); `/forbidden` is never routed to; profile sign-out is a fake message (`ADM/app/profile/page.tsx:117-123`); sidebar identity hard-coded (`admin-navigation.tsx:176-182`); login back-link goes to `/` (`admin-login-card.tsx:67-73`). Session cookie lives on the API origin, so Next middleware cannot read it; a client-side guard is required.
Fix (admin): add a client `AdminSessionProvider` that calls `GET /api/v1/me` on mount; 401 -> `/login?next=`; 403 or role/permission not staff -> `/forbidden`; filter nav and page content by `permissions` (map in section F-02 table); wire `adminAuthClient.signOut()` and clear caches. Backend keeps enforcing (no change needed for this item).

**F-02 (P1, PARTIAL) `/me` and the dashboard do not model delegated authority.**
Evidence: `toMeUserDto` derives `permissions` from `users.role` only (`apps/api/src/modules/users/users.service.ts:25-33`); delegated moderators (role USER + MODERATOR delegation) pass moderation routes (`moderation-scope.ts:24-35`) but `GET /admin/dashboard` is `requireRole(VERIFIER,MODERATOR,ADMIN)` (`admin-dashboard.routes.ts:21`) and `/me.permissions` shows only USER permissions; there is no way for a non-ADMIN to read own delegations (`GET /admin/role-delegations` needs `role:delegate`).
Fix (backend + contracts): extend `MeUserDtoSchema` with `delegations: {delegatedRole, upazilaSlug|null, category|null, expiresAt|null}[]` (own, active only) and `staffAccess: boolean`; relax dashboard guard to "role in VERIFIER/MODERATOR/ADMIN or active MODERATOR delegation". Admin: derive nav visibility from `permissions` + `delegations`.

**F-03 (P1, MISSING) No admin detail reads; edit pages cannot be loaded with real DRAFT/ARCHIVED data.**
Evidence: admin has only list + create/update/archive; public detail reads filter `publicationStatus = PUBLISHED` (`doctors.repository.ts:40,198`, `hospital.service.ts:25`, `clinics.service.ts:41`, `blood-banks.service.ts:27`, `pharmacies.service.ts:19`, `ambulances.service.ts:47`). All `[id]`/`[slug]` pages read mocks (`ADM/app/clinics/[id]/page.tsx:12-14`, `ADM/app/doctors/[slug]/page.tsx:12-13`, hospital page hard-coded `:14-20`).
Fix (backend + contracts): `GET /admin/doctors/{id}` (doctor + specialtyIds + chambers[] + slots[] + verification/publication + version), `GET /admin/facilities/{id}` (all four types, incl. upazila slug, location, source, version), `GET /admin/ambulances/{id}`, `GET /admin/specialties/{id}`, `GET /admin/tests/{id}`; permissions as the matching list route; add typed `Admin*Detail` schemas to `CON/validators/admin-directory.validator.ts`. Admin: route edit pages by UUID (F-26).

**F-04 (P1, MISSING) No admin ambulance list/detail/update/archive; `/pharmacies-ambulances` cannot work for ambulances.**
Evidence: only `POST /admin/ambulances` (`admin-facilities.routes.ts:112-128`); `ambulance_services` has `deletedAt`, `verificationStatus`, no `version` (`ambulance.schema.ts:36-50`); mixed table and shared `[id]` route (`ADM/app/pharmacies-ambulances/[id]/page.tsx`).
Fix: `GET /admin/ambulances` (q, upazila, publicationStatus, verificationStatus, page, limit), `GET/PATCH/DELETE /admin/ambulances/{id}` with `directory:manage`; `AdminAmbulanceUpdateSchema = AdminAmbulanceInputSchema.partial()`. Admin: split into two tabs or add `?type=pharmacy|ambulance` and an id prefix so `[id]` can be resolved.

**F-05 (P1, MISSING/PARTIAL) Admin list endpoints lack the filters the table UIs expose and return untyped raw DB rows.**
Evidence: facilities query `facilityType,page,limit` only (`admin-facilities.routes.ts:44-51`), doctors `page,limit` only (`admin-doctors.routes.ts:42-45`); rows are raw `select()` (`admin-facilities.service.ts:42-56`, `admin-doctors.service.ts:32-46`) with `upazilaId` uuid (no slug/name), no specialties, no chamber summary; every table filters in memory (`admin-directory-table-client.tsx:60-74`, `app/doctors/page.tsx:37-50`, `app/reviews/page.tsx:32-47`, `app/audit-log/page.tsx:23-42`) and has no pagination control.
Fix: add `q` (ilike on name/code; escape `%`/`_`), `upazila`, `publicationStatus`, `verificationStatus`, `includeArchived` (see F-06) to facilities and doctors; add `specialtyId` for doctors; return typed `AdminFacilityListItem {id,slug,facilityType,name,upazilaSlug,upazilaName,dghsCode,licenseNo,phonePrimary,publicationStatus,verificationStatus,lastVerifiedAt,sourceId,version,updatedAt}` and `AdminDoctorListItem {id,slug,fullName,degrees,bmdcRegistration,specialties[{id,name}],activeChamberCount,publicationStatus,verificationStatus,version,updatedAt}` and set them as the OpenAPI response schemas. Admin: server-driven filters with debounced `q`, page/limit in URL, skeleton rows.

**F-06 (P1/P2, CONTRACT/PARTIAL) Archive semantics are one-way and inconsistent; UI archive reason is dropped.**
Evidence: DELETE sets `deletedAt` and `publicationStatus=ARCHIVED` (`admin-facilities.service.ts:208-243`, `admin-doctors.service.ts:158-187`); every later read/update filters `deletedAt IS NULL` (`admin-facilities.service.ts:31,161`; `admin-doctors.service.ts:30,35,103`) so an archived record can never be viewed, re-published or restored; PATCH can also set `publicationStatus: ARCHIVED` without `deletedAt` (`admin-directory.validator.ts:110-114`), creating two archive notions; archive routes have no body (`admin-facilities.routes.ts:95-110`) while the dialog collects a reason (`admin-archive-dialog.tsx`).
Fix: choose one model. Minimal: keep DELETE as "archive" but add `?includeArchived=true` on admin lists/details, add `POST /admin/{doctors|facilities|ambulances}/{id}/restore` (sets `deletedAt=null`, `publicationStatus=DRAFT`, audit `*_RESTORED`), and accept optional `{reason}` body on DELETE stored in `audit_events.metadata`. Admin: add "Archived" toggle and Restore action.

**F-07 (P1, MISSING/PARTIAL) Verification workflow cannot be built for the VERIFIER role.**
Evidence: (1) no queue/read endpoint; only generic lists guarded by `directory:manage`/`doctor:manage`, which VERIFIER lacks (`CON/constants/auth.constant.ts:37-45`). (2) `GET/POST /admin/sources` and `POST /admin/tests` call `assertDirectoryScope(db,actor)` with no scope (`admin-verification.service.ts:29,48`; `admin-tests.service.ts:30`), which for a VERIFIER requires a delegation with NULL upazila and NULL category (`authorization.ts:89-115`, `directory-scope.ts:25-29`); a scoped verifier gets 403 yet `sourceId` is required for price upserts (`admin-directory.validator.ts:133`) and for `VERIFIED` on facilities/ambulances/prices (`admin-verification.service.ts:151-160`). (3) UI posts only `{intent, decisionReason, evidenceNotes}` (`admin.action.ts:27-53`), lacking `entityType`, `entityId`, `sourceId`.
Fix (backend): `GET /admin/verification/queue?entityType&verificationStatus&upazila&page&limit` returning `{entityType,entityId,name,upazilaSlug,verificationStatus,sourceId,lastVerifiedAt,version}` filtered by the actor's verifier scope (reuse `priceScope`/`delegatedScopeFilter`); make `GET /admin/sources` read-only for any `verification:execute` holder (no unscoped requirement); add `GET /admin/lookups/facilities?facilityType=hospital|clinic_diagnostic&upazila&q` (id, name, upazilaSlug) for `test_price:manage` or `verification:execute`. Admin: entity picker + source picker (create via `POST /admin/sources`), map `approve -> VERIFIED`, add `REJECTED`/`NEEDS_REVERIFICATION` choices.

**F-08 (P1, CONTRACT_MISMATCH/PARTIAL) Moderation queues lack display fields and filters; some contributions cannot be approved.**
Evidence: `AdminReviewQueueItem`/`AdminContributionQueueItem` (`CON/validators/community.validator.ts:209-219`) carry no target name/slug/upazila; list routes accept only `status` (`admin-moderation.routes.ts:58-60,76-78`); UI needs title, target link, area, category tabs, search (`app/reviews/page.tsx:21-26,36-47`, `ADM/types/admin.type.ts:92-139`); contribution approval supports only doctor, hospital/clinic/blood_bank/pharmacy facility patches and test_price (`contribution-approval.service.ts:62-153`): new-record proposals (no target) and `ambulance`/`emergency_contact` targets raise 409 `unsupportedRevision`; admin item has no "current value" or conflict flag (`moderation-queue.service.ts:248-261`); list UI approves/rejects inline without reason or `expectedVersion` (`app/submissions/page.tsx:63-83`) and the detail page reuses the review mock action and omits reject (`submission-review-client.tsx:37-40,383-406`).
Fix (backend/contracts): add `targetName`, `targetSlug`, `upazilaSlug` to both admin queue DTOs, add `currentValues` (allow-listed fields only) and `conflict` to contributions, filters `targetType`/`category`/`upazila`/`q`; document that "new record" proposals are manual (admin creates via `POST /admin/facilities` then rejects/approves with a note) or implement create-from-proposal. Admin: decision dialog requiring reason (3-400), send `expectedVersion`/`expectedUpdatedAt` from the loaded item, source picker for `test_price`, add reject button, own action module per resource (no reuse of review action).

**F-10 (P1, MISSING/CONTRACT_MISMATCH) Doctor+chamber editor is not mappable to the current API.**
Evidence: field table F1/F2; chamber API is create-only (`admin-chambers.routes.ts:17-32`); no per-doctor chamber list; doctor then chambers are separate non-atomic calls; `createAdminChamber` does not validate overlapping slots or a single `isPrimary` (`admin-chambers.service.ts:75,100-111`; no DB constraint, `doctors.schema.ts:142-163`) although the UI promises no overlap (`doctor-editor-client.tsx:145-148`).
Fix (backend): `GET /admin/doctors/{id}/chambers`, `PATCH /admin/chambers/{id}` (replace slots in tx), `DELETE /admin/chambers/{id}` (or `isActive=false`), enforce no overlapping active slots per chamber/weekday and at most one active primary per doctor in the service; optionally allow `chambers[]` in `AdminDoctorInput`. Admin: adapter converting `days` text to weekday multi-select + per-day time, `feeAndPhone` to two fields, facility picker, required `chamberName` and `upazilaSlug`, specialty multi-select by uuid; remove chamber photos until a schema exists.

**F-11 (P1/P2, MISSING) Hospital editor and blood-bank service tabs have no write API.**
Evidence: tables exist (`hospital.schema.ts:18-110`, `blood-bank.schema.ts:16-45`, `facilities.schema.ts:84-96`) but `API/routes.ts:21-30` mounts no resource for them; public read routes exist (`hospital.routes.ts` `/departments`, `/services`, `/fees`). UI tabs are local state (`hospital-editor-client.tsx:35-51`, `admin-facility-services-tab.tsx`).
Fix: either (a) keep those tabs mock-only/read-only and label them so during integration, or (b) add `PUT /admin/facilities/{id}/departments|fees|visitor-steps|services` (replace-set, hospital-only checks match DB CHECK constraints) and `PUT /admin/facilities/{id}/blood-bank-services`, each with `sourceId` where the table has it. Decide scope before integration; this is a product decision, not a bug.

##### P2

**F-09 (P2, MISSING) Review "request changes" has no backend operation.** `review-moderation-detail-client.tsx:195-202` vs review enum `PENDING|APPROVED|REJECTED` (`enums.ts:79-83`) and only approve/reject routes (`admin-moderation.routes.ts:108-119`). Fix: remove/rename the button (recommended) or add an enum value + migration + endpoint.

**F-12 (P2, CONTRACT_MISMATCH) Facility form is shared by five resource families but matches none exactly.** See F3/F4. Fix (admin): one form config per `facilityType` (hospital/clinic_diagnostic/blood_bank/pharmacy) plus a separate ambulance form; map `registryCode` to `dghsCode` or `licenseNo`; add `email`, `overview`, `openingHours`, `publicationStatus`; replace `sourceNote` textarea with a source select + "add source" dialog; strip unknown keys (contract is `.strict()`). Fix (contracts): add `photoFileId`, `imageAlt` to `AdminFacilityInput/Update` (column exists at `facilities.schema.ts:38-41`) if photos are in scope.

**F-13 (P2, CONTRACT_MISMATCH/MISSING) Test-price form.** Reuses facility mock action with disguised fields (`admin-test-price-form.tsx:36,115-146`), hardcoded slug/facility options (`ADM/constants/navigation.constant.ts:101-113`), Bangla digits fail the ASCII-`\d` regex (`admin-directory.validator.ts:17-21`), no `expectedVersion`, `method`, `unit`, `sourceId`, effective date has no backend field, and the shared table's archive button has no delete route. Fix: dedicated action; normalise digits (`০-৯` to `0-9`) and map the "unavailable" text to `null`; load `version` from `GET /admin/test-prices/{id}` and send as `expectedVersion`, handle 409; hide archive on this table; drop effective date or show `updatedAt`.

**F-14 (P2, MISSING/CONTRACT_MISMATCH) Specialty and medical-test catalogs are create-only.** Edit pages key on constant slugs (`ADM/app/specialties/[id]/page.tsx:12-17`, `ADM/app/medical-tests/[id]/page.tsx:12-18`); no PATCH/GET/DELETE; DB deletes are `restrict`/no `deletedAt` (`doctors.schema.ts:28-34`, `diagnostics.schema.ts:24-31`), no unique name. Fix: `PATCH /admin/specialties/{id}` and `PATCH /admin/tests/{id}` (+ `GET` detail), no delete; admin routes by uuid; remove fake status/area columns.

**F-15 (P2, CONTRACT_MISMATCH) Contributors page vs users/roles/delegations.** See F7. Page needs: role badge from `role`, status `ACTIVE|SUSPENDED` only, mandatory reason (3-300), remove `area`/`contributionsCount`/"blocked" or add them backend-side, add role-change dialog (`role:delegate`) and delegation panel (list/create/revoke), and gate the whole page to ADMIN (`user:manage`). The nav shows it to everyone today.

**F-16 (P2, CONTRACT_MISMATCH) Audit log and history tabs.** See F10. Filters are exact-match only (`admin-audit.routes.ts:15-22`); no actor name/role join, no outcome, no date range, no `q`; entity vocabulary split (`healthcare_facility` in facility CRUD `admin-facilities.service.ts:113,200,236` vs `facility` in verification `admin-verification.service.ts:227,232`); audit read is ADMIN only while facility editors are MODERATOR. Fix: join `users.name/role`, add `from`/`to`/`q`, normalise to one `entityType` value (or accept both in filter), and add an entity-scoped read (`GET /admin/audit-events?entityType&entityId` allowed for `directory:manage`/`doctor:manage` on their entity types).

**F-17 (P2, MISSING) Dashboard widgets without backend.** Visit/login trend, per-category verified/pending stats and "recent facilities" have no data source (see A2); counts are global (`admin-dashboard.service.ts:83-184`) even for scoped verifiers; recent audit events only for ADMIN (`:185-191`). Fix: add `verificationByCategory` and `recentFacilities` to `AdminDashboardSummary` or keep those widgets clearly mock/removed; do not invent analytics.

**F-18 (P2, PARTIAL) Session transport across admin and API origins.** Cookie is `SameSite=Lax`, host-only (`auth.ts:163-168`); a browser sends it on XHR only when admin and API are same-site (sibling subdomains of one registrable domain, or localhost ports); separate `workers.dev` hosts will not work; cookie writes need `Origin` equal to a trusted origin, requiring `ADMIN_APP_URL`/`CORS_ALLOWED_ORIGINS` set (`credentials.ts:36-47`, `auth.config.ts:19`). Admin hardcodes `http://127.0.0.1:3000` web links (`admin-shell.tsx:62`, `admin-navigation.tsx:187`, mocks) and API URL default (`lib/auth-client.ts:3`). Fix: deploy both on one registrable domain, set env vars, replace hard-coded URLs with `NEXT_PUBLIC_WEB_URL`; admin actions must be client calls (the `actions/admin.action.ts` module is not `"use server"`; server actions cannot read the API-origin cookie).

**F-20 (P2/P3, CONTRACT_MISMATCH/SECURITY) Upload and files.** SVG is offered (`hospital-editor-client.tsx:171,262`; `image-upload-dropzone.tsx` `allowSvg`) but the API accepts only jpeg/png/webp (+pdf for evidence) (`apps/api/src/utils/r2.ts:13-20`; `admin-files.service.ts:22-28`); max 5 MB matches UI text; upload and delete need `directory:manage` so VERIFIER cannot upload `VERIFICATION_EVIDENCE` and no verification field references a file id; only `doctor.photoFileId` and hospital-step `photoFileId` columns exist, facility has the column but no contract field; multi-image galleries have no schema. `deleteAdminFile` deletes any file by id with no reference or ownership check and calls R2 delete before commit (`admin-files.service.ts:130-146`, P3, SECURITY_ISSUE). Fix: remove SVG from UI (or add safe SVG sanitising backend, not recommended), allow verifiers to upload evidence, add `evidenceFileId` to verification input if needed, reference-check before delete and perform R2 delete after commit.

**F-21 (P2, PARTIAL) No optimistic concurrency on doctor/facility PATCH.** `version` is bumped but never compared (`admin-doctors.service.ts:127`, `admin-facilities.service.ts:176-181`) while price/contribution/review decisions are compare-and-set. Fix: optional `expectedVersion` in `AdminDoctorUpdate`/`AdminFacilityUpdate`; 409 on mismatch; UI sends loaded version and shows refresh prompt.

**F-22 (P2, CONTRACT_MISMATCH) Status vocabulary.** UI `AdminRecordStatus` and filter options (`ADM/types/admin.type.ts:3-10`, `ADM/constants/navigation.constant.ts:58-65`) do not map 1:1 to the three backend dimensions (publication, verification, moderation) - see mapping table. Fix: two filters (publication, verification) in directory tables, enum-driven badges per domain; drop `registry-matched` or derive it from source type.

**F-23 (P2, PARTIAL) Delegation semantics are easy to misconfigure.** Delegation never changes `users.role`; VERIFIER delegation is effective only if `users.role = VERIFIER` (`directory-scope.ts:22-27`) and TRUSTED_CONTRIBUTOR delegation has no effect (`CON/constants/auth.constant.ts:22-27`); `moderation:review` and `moderation:submission` permissions are never checked (`grep` shows no `requirePermission("moderation:...")`). Fix: delegation UI should require/prompt the matching base role for VERIFIER and explain moderator scope; either enforce or delete the unused permissions.

**F-32 (P2, MISSING) `packages/api-client` admin client lacks methods** for list doctors/facilities/specialties/tests/sources/test-price history, archive doctor/facility, create ambulance, upload/delete file; most mutation responses are parsed as `z.unknown()` (`packages/api-client/src/admin.ts:129-189`). Add after typed response schemas exist (F-19).

##### P3 and cross-cutting

**F-19 (P2, typed-response gap) `z.unknown()` response schemas (16 operations).** Runtime shape in all cases is the raw drizzle row (`Date` to ISO strings by JSON), including internal columns.

| operationId | Route | File:line | Runtime shape |
|---|---|---|---|
| listAdminDoctors | GET /doctors | `admin-doctors.routes.ts:48` | `doctors` row + ISO `createdAt/updatedAt`; still has `deletedAt/deletedBy` |
| createAdminDoctor | POST /doctors | `:66` | raw `doctors` row |
| updateAdminDoctor | PATCH /doctors/{id} | `:86` | raw `doctors` row (no specialties) |
| listAdminSpecialties | GET /specialties | `:117` | `specialties[]` `{id,slug,name,iconName,description}` |
| createAdminSpecialty | POST /specialties | `:135` | `specialties` row |
| createAdminChamber | POST /chambers | `admin-chambers.routes.ts:31` | `doctor_chambers` row (no slots) |
| listAdminFacilities | GET /facilities | `admin-facilities.routes.ts:53` | `healthcare_facilities` row + ISO dates; includes `isSample`,`deletedBy` |
| createAdminFacility / updateAdminFacility | POST/PATCH /facilities | `:71,:90` | raw row |
| createAdminAmbulance | POST /ambulances | `:126` | `ambulance_services` row |
| createAdminEmergencyContact | POST /emergency | `:146` | `emergency_contacts` row |
| listAdminMedicalTests / createAdminMedicalTest | GET/POST /tests | `admin-tests.routes.ts:51,:69` | `medical_tests` row(s) with `keywords` |
| listAdminTestPriceHistory | GET /test-prices/{id}/history | `:142` | `test_price_history` rows (limit 50) with ISO `recordedAt` |
| listAdminInformationSources / createAdminInformationSource | GET/POST /sources | `admin-verification.routes.ts:33,:51` | `information_sources` rows (limit 100) |
| executeAdminVerification | POST /verification | `:70` | `{entityType, entityId, verificationStatus}` |

Typed already: dashboard, audit, users (list/get/status/role), delegations (list/create/revoke), reviews/contributions (queue, detail, decisions), test-prices (list/get/upsert), file upload, doctor/facility archive. Fix: add `Admin{Doctor,Facility,Ambulance,Specialty,MedicalTest,Chamber,Source,PriceHistory,EmergencyContact,Verification}` response schemas in `CON/validators/admin-directory.validator.ts`/`admin-governance.validator.ts`, export them from `CON/index.ts` (note `AdminTestPriceItemSchema`, `AdminDelegation*Schema` are only reachable through deep subpath imports today, `admin-tests.routes.ts:6-9`, `packages/api-client/src/admin.ts:20-34`), and project rows through DTO mappers to drop `deletedBy`/`isSample`.

**F-24 (P3, NOT_REQUIRED/cleanup) Complaints module removal verification.** API, DB schema, contracts, api-client, mock-api have zero `complain*` references; both OpenAPI tests assert `paths` contain no "complaint" (`apps/api/tests/phase08-community.test.ts:31`, `phase09-admin.test.ts:54`); admin nav has no complaints entry (`navigation.constant.ts:3-56`). Remnants: two Admin UI strings: `ADM/app/reviews/page.tsx:71` (tells moderators complaints are reviewed in a separate "অভিযোগ ও রিপোর্ট" section) and `ADM/app/profile/page.tsx:23` (permission bullet "অভিযোগ ও রিপোর্ট ব্যক্তিগত কিউতে পর্যালোচনা"); also `apps/web/mocks/home.mock.ts`, `hospital.mock.ts`, `constants/pages.constant.ts` (web, out of scope) and many planning docs (`AGENTS.md:80` skill row, `PROJECT_CONTEXT.md:61`, `docs/backend/ARCHITECTURE.md:5,142,152,161,173`, `docs/03-design/ADMIN_DESIGN.md:14,31`, `.agents/rules/06-api-contracts.md:23`). Fix: delete the two Admin UI strings; update docs separately.

**F-25 (P3) Misc backend hygiene.**
* Moderation decision routes omit `security: sessionSecurity` (`admin-moderation.routes.ts:90-105`), so OpenAPI shows them as unauthenticated (runtime is still protected).
* `ilike` search does not escape `%`/`_` (`admin-users.service.ts:255-258`, `admin-test-prices.repository.ts:123-127`, via `normalizeSearchQuery` in `utils/query.ts:31-37`).
* Specialties/tests are created with random slug suffix and no name uniqueness, so duplicates are possible (`admin-doctors.service.ts:189-214`, `admin-tests.service.ts:24-50`).
* Doctor slug fallback for Bangla names is `doctor-xxxxxx` (`packages/utils/src/slug.ts`), so mock slugs like `dr-chandan-kumar-sen` will not exist (F-26).
* Dashboard counts expose global pending-review/contribution totals to VERIFIER (`admin-dashboard.service.ts:151-161`).

**F-26 (P3) Admin edit routes use slugs/constants; API keys are UUIDs.** `/doctors/[slug]`, `/specialties/[id]` (slug constant), `/medical-tests/[id]` (slug constant), `/pharmacies-ambulances/[id]`. Fix: use `id` from list rows as the route segment (the doctor list already returns `id`).

**F-27 (P3, NOT_REQUIRED) Demo export buttons** (`admin-toolbar.tsx:349-359`, shown on every table): no backend; remove or implement client-side CSV of the current page.

**F-29 (P3, MISSING backend, NOT_REQUIRED by current screens) Emergency contacts admin:** only create exists; no list/update/delete although verification supports `emergency_contact` (`admin-verification.service.ts:236-262`). No Admin page exists for them; add list/patch/delete only if a page is added.

#### (c) UI state fixes clearly needed for integration

1. App-wide: session loading (blocking skeleton before any page), 401 redirect with `next`, 403 forbidden route, global error boundary mapping `ApiClientError.code` to messages; offline/5xx retry on lists.
2. Every table (`admin-directory-table-client.tsx`, `app/doctors/page.tsx`, `app/reviews/page.tsx`, `app/audit-log/page.tsx`, contributors list): loading skeleton rows, error state with retry, empty state vs "no matches" (already has the second), server pagination control, debounced search, filter state in URL; remove demo export notice (`exportNotice` blocks).
3. Mutation dialogs: archive and user status dialogs need pending/disabled state, error display, and must send reason (archive: reason needs a backend field, F-06; user status: reason required 3-300, currently optional `contributors-management-client.tsx:231-236`). Replace `(ডেমো)` success messages with real results; invalidate list after success.
4. Moderation: replace inline approve/reject buttons on `/submissions` with a confirm dialog requiring reason (3-400); pass `expectedVersion`/`expectedUpdatedAt`; handle 409 ("already decided/changed") with a refetch prompt; show 403 "own record" message; add Reject on submission detail; remove "request changes" on reviews unless F-09 resolved; require checklist ticks only as a client aid.
5. Forms (doctor, facility, ambulance, test price, catalog): field-level errors from `ApiClientError.details`, max-length/URL/email validation aligned to contracts (name 180, address 250, url http/https, `visitFeeBdt`/`priceBdt` regex with Bangla-digit normalisation), disabled submit while pending, unsaved-changes guard, 404 view for missing records, 409 view for duplicate BMDC (`errorHandler.middleware.ts:58`) and stale version.
6. Lookups: specialty, facility, source and test pickers need loading/empty/error states and a clear message when the role cannot read the lookup (VERIFIER 403, F-07).
7. Doctor editor: partial-failure handling for sequential "create doctor then chambers" (show which chamber failed, allow retry without duplicating the doctor).
8. Navigation/pages by role: hide Contributors and Audit log for non-ADMIN, hide Doctors/Specialties/facility pages for VERIFIER, show Reviews/Submissions for MODERATOR/ADMIN/delegated moderators (cannot be known from `/me` today, F-02).
9. Dates/numbers: server returns ISO and numeric strings; add Bengali/Asia-Dhaka formatters; keep `null` price as "তথ্য পাওয়া যায়নি", not 0.
10. Dashboard: per-widget loading/error; clearly label or remove mock-only widgets (visits/logins chart, per-category stats, recent facilities) until backed (F-17).

#### Summary counts (matrix rows by status)
Total matrix rows: 120. READY 23, PARTIAL 30, MISSING 32, CONTRACT_MISMATCH 25, SECURITY_ISSUE 2, NOT_REQUIRED 8. (Rows with `*` are counted under their base status; the `*` marks an untyped `z.unknown()` response, see F-19.)

No P0 findings. Findings F-01..F-32 above cover all non-READY rows; some IDs (F-28, F-30, F-31) are intentionally unused.

## Appendix C — Backend security, architecture and business-logic audit

#### (a) Route / guard table

Global stack (`apps/api/src/app.ts:23-31`): `requestId` -> `requestLogger` -> `secureHeaders` -> `corsMiddleware` (allowlist, credentials) -> `validateRuntimeConfig` -> `/api/*` `bodyLimitMiddleware` (1 MB JSON; 5 MB+16 KB only for `POST /api/v1/admin/files/upload`) -> `errorHandler`. No rate limiting and no Turnstile are mounted anywhere (see F-02).

Auth primitives: `requireAuth` (cookie / signed bearer / ES256 JWT, DB session re-read, status!=ACTIVE -> 403, cookie writes need trusted `Origin`) `apps/api/src/middleware/authentication.ts`; `requirePermission`/`requireRole` `apps/api/src/middleware/authorization.ts`; ownership `apps/api/src/middleware/ownership.ts`; scoped delegation `delegatedScopeFilter`/`assertDirectoryScope`/`assertModerator`.

| Route (prefix /api/v1 unless noted) | Method | Guard | Notes |
|---|---|---|---|
| /api/auth/* | ALL | Better Auth handler (`lib/auth/auth-handler.ts`); cookie writes need trusted Origin; JWT rejected (401); suspended -> 403 on session paths | Redirect allowlist hook on `/sign-in/social`; update-user/delete-user/link/unlink/token-refresh paths disabled |
| /health (root), /health, /ready | GET | public | `/ready` opens a PG connection per request, unauthenticated (F-27) |
| /openapi.json, /reference | GET | public | full admin surface documented publicly (F-26) |
| /home, /upazilas, /specialties | GET | public | read-only aggregates |
| /hospital, /hospital/{departments,services,fees,doctors,contacts} | GET | public | published-only (`getPrimaryHospital`) |
| /doctors, /doctors/{slug} | GET | public | PUBLISHED + not deleted |
| **/doctors/{id}/chambers** | GET | public | **NO publication check on the doctor (F-01)** |
| /clinics, /{slug}, /{id}/doctors, /{id}/chambers, /{id}/services, /{id}/tests | GET | public | `assertPublishedClinicExists` on each |
| /blood-banks, /{slug}, /{id}/services, /{id}/fees | GET | public | `assertPublishedBloodBankExists` |
| /pharmacies, /{slug}, /{id}/services | GET | public | `assertPublishedPharmacyExists` |
| /ambulances, /{slug}, /{id}/fares | GET | public | PUBLISHED + not deleted |
| /emergency/contacts | GET | public | no publication concept in table |
| /tests, /{slug}, /{id}/prices, /{id}/facilities | GET | public | price masked to null unless verified+sourced (`tests/public-test-price.ts`) |
| /search | GET | public | escapeLike applied; per-group limit; max 30 |
| /reviews, /reviews/summary, /reviews/{id} | GET | public | APPROVED + not deleted + target published; exposes `authorName` (F-03) |
| /reviews | POST | requireAuth | advisory-lock dedupe; starts PENDING |
| /reviews/me | GET | requireAuth | author-scoped |
| /reviews/{id} | PATCH | requireAuth + `assertResourceOwnership` (no elevated roles) | resets to PENDING (F-09) |
| /reviews/{id} | DELETE | requireAuth + author in WHERE | soft delete |
| /me | GET, PATCH | requireAuth | PATCH: `UpdateMeSchema` strict, only `name` (F-04) |
| /me/reviews, /me/contributions | GET | requireAuth (route spread keeps middleware) | |
| /contributions | POST | requireAuth | allowlisted payload keys; no dedupe/limit (F-10) |
| /contributions/me, /{id} | GET | requireAuth + ownership | 403 (not 404) for non-owner (F-21) |
| /contributions/{id} | PATCH | requireAuth + ownership + version CAS | |
| /contributions/{id}/withdraw | POST | requireAuth + ownership + version CAS | |
| /admin/* | ALL | `adminRouter.use("*", requireAuth)` (`modules/admin/routes.ts:19`) then per-route below | |
| /admin/dashboard | GET | `requireRole(VERIFIER,MODERATOR,ADMIN)` | audit feed only if `audit:read` |
| /admin/audit-events | GET | `requirePermission("audit:read")` (ADMIN) | |
| /admin/users, /{id} | GET | `user:manage` (ADMIN) | |
| /admin/users/{id}/status | PATCH | `user:manage`; service: self-change forbidden, last-admin protection, advisory lock, sessions deleted, audit in tx | |
| /admin/users/{id}/role | PATCH | `role:delegate` (ADMIN); same service guards | |
| /admin/role-delegations | GET, POST | `role:delegate` (ADMIN); no self-delegation; tx + audit | roles limited to TRUSTED_CONTRIBUTOR/VERIFIER/MODERATOR |
| /admin/role-delegations/{id} | DELETE | `role:delegate` (ADMIN) | idempotent revoke |
| /admin/files/upload, /{id} | POST, DELETE | `directory:manage` (MODERATOR/ADMIN) | MIME + magic-byte + 5 MB; random key; audited |
| /admin/doctors, /specialties, /chambers (POST only) | GET/POST/PATCH/DELETE | `doctor:manage` | no scope (global role only); no chamber update/delete route (F-14) |
| /admin/facilities, /ambulances, /emergency | GET/POST/PATCH/DELETE | `directory:manage` | |
| /admin/tests, /test-prices (+/{id}, /{id}/history) | GET/POST | `test_price:manage` + `assertDirectoryScope` / `priceScope` in service | scoped VERIFIER filtered correctly |
| /admin/sources, /verification | GET/POST | `verification:execute` + `assertDirectoryScope` in service | |
| /admin/reviews, /reviews/{id}, /{id}/approve, /{id}/reject | GET/POST | auth only at route level; `assertModerator` + `reviewScope` inside service (tx, FOR UPDATE, self-moderation blocked, optimistic `expectedUpdatedAt`) | guard lives in service, not middleware |
| /admin/contributions, /{id}, /{id}/approve, /reject, /request-revision | GET/POST | auth only at route level; `assertModerator` + `contributionScope` inside service (tx, FOR UPDATE, version CAS, apply+audit in same tx) | same |

Routes with NO guard that should have one: none found. Routes whose guard is service-only (moderation) are covered by tests that assert scope SQL (see section c).
Dead guards/middleware: `optionalAuth`, `requireActiveUser`, `dbMiddleware`, `verifyTurnstile` are exported but never mounted.

---------------------------------------------------------------------------

#### (b) Findings

##### P1 - High

**F-01 [P1] Public endpoint leaks chambers of unpublished / archived / deleted doctors**
- Evidence: `apps/api/src/modules/doctors/doctors.controller.ts:39-49` (`getDoctorChambers` calls `listDoctorChambers(db, id)` directly); `doctors.service.ts:18` + `chambers.repository.ts:42` (`findActiveChambersByDoctorId` filters on chamber `isActive` and the *facility's* publication only; never joins `doctors.publicationStatus` / `deletedAt`). Compare with every sibling sub-resource (`/clinics/{id}/...`, `/blood-banks/{id}/...`, `/pharmacies/{id}/services`, `/ambulances/{id}/fares`) which call an `assertPublished*` first. Archive path `admin-doctors.service.ts:158` (`archiveAdminDoctor`) sets `deletedAt` but does not deactivate chambers, so archived doctors keep exposing chambers.
- Scenario: anyone holding a doctor UUID (leaked via an old link, cache, review/contribution payload, or a previously published doctor that was archived for a wrong/defamatory entry) calls `GET /api/v1/doctors/{id}/chambers` and receives chamber name, serial phone, fee, weekly slots, address, Maps URL, source for a DRAFT/ARCHIVED doctor. Violates BR-002 / rule 13 (only PUBLISHED records are public).
- Fix: in `getDoctorChambers` first run the same predicate as `findPublishedDoctorBySlug` (id + `publicationStatus='PUBLISHED'` + `deletedAt IS NULL`), 404 otherwise; add a regression test (draft, archived, soft-deleted doctor -> 404).

**F-02 [P1] No rate limiting / anti-bot on any route; Turnstile middleware is dead code; docs claim otherwise**
- Evidence: `apps/api/src/middleware/turnstile.middleware.ts:7` (`verifyTurnstile`) is never imported (grep: 0 uses); grep for `rateLimit` in `apps/api/src` and `wrangler.jsonc` = none; no `.github/` directory at repo root (no CI/WAF-as-code either). Turnstile also fails OPEN when `TURNSTILE_SECRET_KEY` is unset (`turnstile.middleware.ts:9-12`). `docs/backend/SECURITY.md` section 1 and BR-021 ("Google Auth plus rate limiting") state the control exists.
- Scenario: a single signed-in account can script unlimited `POST /reviews` (via delete+recreate), `POST /contributions`, `PATCH /reviews/{id}` loops, `/me`, `/search`, `/ready` (DB connection per hit); moderation queues can be flooded; `/ready` and public search can be used for cheap DB-connection exhaustion. Better Auth's own limiter is memory-backed per isolate (needs verification, see N-01) and not configured here.
- Fix (minimal): enforce per-user and per-IP limits on write routes using the Workers Rate Limiting binding or Cloudflare WAF rules, committed in repo (wrangler `ratelimits` / IaC), plus a per-user pending-contribution cap and per-target daily review-edit cap; wire `verifyTurnstile` on `POST /reviews`, `POST /contributions` and fail CLOSED in staging/production when the secret is missing. Until done, correct `docs/backend/SECURITY.md` so it does not claim the control.

**F-03 [P1] Public review endpoints expose the reviewer's real (Google) display name, and it is a live join (rename bypasses moderation)**
- Evidence: `modules/reviews/reviews.repository.ts:75` and `:99` select `users.name AS authorName`; `reviews.service.ts:54` and `:71` return it in `GET /reviews` and `GET /reviews/{id}`; contract `packages/contracts/src/validators/common.validator.ts:58` (`authorName: z.string().min(1)`). `users.name` is the Google profile name on first login (`auth.ts` Google provider) and is user-editable via `PATCH /me` (`users.service.ts:updateCurrentUserProfile`, `UpdateMeSchema` 2-80 chars) with no moderation.
- Scenario: (1) conflicts with RISK-007 ("Never expose contributor/reporter identities publicly") and rule 07 PII minimisation: every approved reviewer is publicly identifiable by real name (retaliation risk in a small district). (2) A user can rename themselves to a doctor/official name or abusive text after approval and the approved reviews instantly display that name publicly, unmoderated. (Inconsistent with doctor detail `approvedReviews`, which omits the author.)
- Fix: return a stable anonymised label (e.g. "Verified citizen") or a separate moderated `displayName` snapshot stored on the review at approval time; never join live `users.name` into public DTOs. Confirm product intent with owner before integration.

**F-04 [P1] wrangler.jsonc: staging and production share one Hyperdrive config and one R2 bucket; default (top-level) environment is `development`**
- Evidence: `apps/api/wrangler.jsonc:13`, `:35`, `:57` (identical Hyperdrive id `43a3e43f...` for top-level, staging, production) and `:19`, `:41`, `:63` (bucket `arogdisha-media` for all). Top-level `vars.APP_ENV = "development"` with localhost CORS (`:24`, `:28`); top-level secrets list omits `BETTER_AUTH_URL` (`:21`).
- Scenario: if these IDs are real, staging deployments read/write the production database and bucket (staging testing mutates prod data, staging admin sessions touch prod). A plain `wrangler deploy` (no `--env`) ships APP_ENV=development to a public worker: dev CORS/localhost trusted origins (`auth.config.ts:4-25`) and the dev fallback auth secret (F-12) become reachable.
- Fix: distinct Hyperdrive IDs and bucket per environment; rename the top-level to a local-only config or set `APP_ENV` to a non-deployable value and make `package.json` deploy scripts always pass `--env`. Mark "needs verification" only for whether the ids are placeholders; the duplication itself is confirmed.

**F-05 [P1] Business rule BR-021 / BR-034 gap: no duplicate or volume control on contributions; and review moderation outcome is not final**
- Evidence: `contribution-submission.service.ts:20-72` inserts unconditionally (no unique index, no lookup of existing PENDING contribution for same user+target; `db/schema/contributions.schema.ts:20-49` has no unique index); `reviews.service.ts:130-170` lets the author PATCH any non-deleted review regardless of status, forcing `status: "PENDING"` (`:166`), including REJECTED ones.
- Scenario: one account spams hundreds of PENDING contributions against the same doctor/price (moderator queue DoS, audit noise); an author whose abusive review was REJECTED re-submits it endlessly with 1-character edits; an APPROVED review is silently pulled from public rating aggregates whenever its author PATCHes `{}`-equivalent changes (ReviewUpdateSchema requires at least one key but not that a value changes).
- Fix: partial unique index on (submitted_by_user_id, target_entity_type, target_entity_id) WHERE status IN ('PENDING','NEEDS_REVISION'); cap open contributions per user (e.g. 10); forbid PATCH on REJECTED reviews (or require a new submission with cooldown); do not reset to PENDING when no field actually changed.

##### P2 - Medium

**F-06 [P2] "Sample / fictional" records are not flagged or excluded from non-dev environments**
- Evidence: `healthcareFacilities.isSample` exists (`db/schema/facilities.schema.ts:57`) but is never read by any query (grep `isSample` in `src/modules` = only `contributions.validation.ts:30` protected key); doctors/ambulances/reviews have no such column; seeds insert PUBLISHED fictional doctor `sample-doctor-1`, an APPROVED fictional review, sample facilities (`db/seed-fixtures.ts`, `seed-phase07-fixtures.ts`, `seed-phase08-fixtures.ts:45-70`); `db/seed.ts:17` only refuses `APP_ENV === "production"` literally (unset APP_ENV defaults to development).
- Scenario: running `db:seed` against staging or against any DB with `APP_ENV` unset publishes fictional doctors/reviews to the public API with nothing marking them as samples (violates rule 13 "no fabricated data").
- Fix: refuse seed unless `APP_ENV` is explicitly `development|test`; add `isSample` to doctors/ambulances/reviews (or exclude by slug prefix) and filter `isSample=false` in every public repository when `APP_ENV` is staging/production; expose `isSample` in DTOs for dev.

**F-07 [P2] Dev fallback auth secret reachable by any non-staging/production APP_ENV**
- Evidence: `lib/auth/auth.ts:51` `secret: secret ?? "dev-only-better-auth-secret-32-chars"`; the length/required check at `:29` only fires when deployed (`production|staging`) or a secret exists.
- Scenario: a deployment with unset/typo'd `APP_ENV` (see F-04 top-level default) and a missing secret signs sessions with a public constant -> session forgery (login as any user id, including ADMIN).
- Fix: fail closed - throw unless `APP_ENV` is explicitly `development|test`; remove the literal fallback entirely for non-test.

**F-08 [P2] Doctor "VERIFIED" has no provenance (no source, no timestamp); chambers cannot be verified at all**
- Evidence: `admin-verification.service.ts:98-109` updates only `doctors.verificationStatus`; `assertVerificationSource` is called for facility/ambulance/test_price/contact but not doctor; `doctors` table (`db/schema/doctors.schema.ts:35-60`) has no `sourceId`/`lastVerifiedAt`; `AdminVerificationInputSchema.entityType` (`packages/contracts/.../admin-governance.validator.ts:62`) has no `chamber`, so `doctor_chambers.lastVerifiedAt` can never be set through the API even though rule 06/13 require source+lastVerifiedAt per chamber.
- Fix: add `chamber` entity type (require source, set `lastVerifiedAt`), and require source + timestamp for doctor VERIFIED (add columns).

**F-09 [P2] Review edit resets status to PENDING even if nothing changed; REJECTED review can be re-opened (see F-05) and moderator `REJECTED -> *` is a dead end**
- Evidence: `reviews.service.ts:130-170`; `moderation-decisions.service.ts:57-62` (approve only from PENDING; reject refused when already REJECTED). A REJECTED review the author edits becomes PENDING again and can be approved; that is by design but undocumented and unbounded.
- Fix: as F-05; document the state machine and add a `REMOVED/BLOCKED` terminal status for abusive content.

**F-10 [P2] Approved contributions often cannot become public (approval path silently narrower than submission path)**
- Evidence: submission allowlist `contributions.validation.ts:33-64` accepts 30 keys (address, googleMapsUrl, specialties, chamberName, visitFeeBdt, publishedFareBdt, serviceFeeBdt, scheduleNote ...); `contribution-approval.service.ts:29-60` applies only doctor{fullName,degrees,bmdcRegistration,workplace}, facility{name,phones,email,overview,openingHours,dghsCode,licenseNo}, test_price{priceBdt}; anything else, any contribution without a target (new entity), and `ambulance`/`emergency_contact` targets throw 409 `unsupportedRevision` (`:62`, `:69`, `:99`). Payload values are never validated against the per-target schema at submit time.
- Scenario: contributors submit corrections that can never be approved; "approved content becomes publicly visible" cannot hold for those categories; moderator must reject.
- Fix: validate payload against the per-target patch schema at submission (400 early), and implement or explicitly reject unsupported categories (ambulance, emergency_contact, chambers, new entities) in `ContributionSubmissionSchema`.

**F-11 [P2] Response/error envelopes deviate from rule 06 (integration contract risk)**
- Evidence: `utils/apiResponse.ts` returns `{success,message,data,meta{page,limit,total,totalPages,hasMore},timestamp}`; errors `{error:{code,message,details}}` (`errorHandler.middleware.ts`, contract `packages/contracts/src/validators/error.validator.ts`). Rule `.agents/rules/06-api-contracts.md` mandates `{items,page,limit,total,hasMore}` and `{error:{code,messageBn,messageEn,details?}}`. `auth-handler.ts:25-28,37` returns a third shape `{code,message}`.
- Fix: decide the authoritative shape (code is consistent internally; update rule 06 + frontend mock layer or change code) before integration starts.

**F-12 [P2] Review integrity relies only on an advisory lock; no DB uniqueness**
- Evidence: `review-submission.service.ts:14-18` advisory lock + SELECT; `db/schema/contributions.schema.ts:66-93` and migration `drizzle/0000_overjoyed_swordsman.sql:463` define only a non-unique index.
- Fix: partial unique index `(author_user_id,target_type,target_id) WHERE deleted_at IS NULL`.

**F-13 [P2] All security/business tests are mock-driven; no real-PostgreSQL integration tests**
- Evidence: `apps/api/tests/helpers/pg-fixture.ts` spies `Client.query`; assertions are SQL-string matches (e.g. `phase09b-moderation.test.ts:30-33`). Transaction rollback, FOR UPDATE races, advisory locks, scoped-delegation SQL correctness (`reviewScope`/`contributionScope` correlated sub-selects) are therefore unproven. `docs/backend/SECURITY.md` itself says live tests are NOT_EXECUTED when absent.
- Fix: add a CI job with a disposable Postgres (service container / PGlite) and run the cases in section (c).

**F-14 [P2] No admin API to update/deactivate chambers or slots, or to unpublish/restore via verification**
- Evidence: `modules/admin/directory/admin-chambers.routes.ts` exposes only `POST /chambers`; `admin-doctors.service.ts:158` archive does not cascade. Together with F-01 a wrong chamber cannot be corrected or hidden through the API.
- Fix: add PATCH/DELETE for chambers and slots (with version + audit) and cascade `isActive=false` on doctor archive.

**F-15 [P2] Local secret files hold live-looking credentials (untracked)**
- Evidence (type only, values not read): `apps/api/.dev.vars:3` DB connection string, `:5` Better Auth secret, `:8` Hyperdrive local connection string, `:15` Google OAuth client secret, `apps/api/.env:2` DB connection string. Both are gitignored (`.gitignore:30,33`) and absent from git history (`git log --all -- apps/api/.dev.vars apps/api/.env` empty); no secret-pattern hits in tracked files (only `USER:PASS` placeholders in examples).
- Fix: none required for the repo; rotate if this machine/workspace was ever shared; add a pre-commit secret scan.

**F-16 [P2] No CI workflow exists (`.github/` absent)**
- So no automated typecheck/lint/test/audit gate protects the above regressions. (Outside API runtime but integration-blocking for gating.)

##### P3 - Low

- **F-17** `apps/api/src/modules/admin/users/admin-users.service.ts:49`, `doctors/doctors.repository.ts:48-50`, `facilities/facilities.service.ts:49`, `tests/tests.service.ts` (`pattern = %${search}%`), `ambulances.service.ts:56,60,64`, `admin-test-prices.repository.ts` interpolate user text into ILIKE without escaping `%`/`_` (only `search.service.ts` has `escapeLike`). Impact: wildcard widening only (no injection; params are bound). Fix: shared `escapeLike` in `utils/query.ts`.
- **F-18** Non-owner access to `/contributions/{id}` and `PATCH /reviews/{id}` returns 403 vs 404 for missing (`contributions.service.ts:58`, `ownership.ts:19`) -> UUID existence oracle (low, UUIDs). Fix: return 404 for non-owners.
- **F-19** `googleMapsUrl` accepts any http(s) host (`admin-directory.validator.ts:93-97`), stored and later rendered as a link; admin-only input but allows look-alike/phishing links and plain http. Fix: allowlist `google.com/maps`, `maps.app.goo.gl`, require https.
- **F-20** DB check allows zero fees/prices (`blood-bank.schema.ts:44-47`, hospital fee check) while rule 06 says missing price is `null`, never `0`. Fix: require `> 0` or keep null.
- **F-21** Audit trail lacks context: approved contributions record `entityId = contribution id` only, not the changed target (`moderation-decisions.service.ts:194-199`); doctor/facility updates and role-delegation create write no metadata; user-driven actions (review create/edit/delete, contribution withdraw) are not audited. Fix: add `metadata` (target type/id, previous->new, reason).
- **F-22** `listAdminDoctors`/`listAdminFacilities`/`listInformationSources` spread raw DB rows (`...r`) - not field-whitelisted (admin-only; includes `deletedBy`, `photoFileId`, source `notes`). Fix: explicit DTO mappers.
- **F-23** Dead / unused code: `optionalAuth`, `requireActiveUser` (`middleware/authentication.ts:58-64`), `dbMiddleware`, `verifyTurnstile`, `getFilesMetadataByIds`, `getR2Object` (no read API for stored evidence), `TRUSTED_CONTRIBUTOR` delegation grants nothing (`ROLE_PERMISSIONS` identical to USER; no code path reads it).
- **F-24** Files over 250 lines: `db/seed-fixtures.ts` (303), `modules/ambulances/ambulances.service.ts` (255), `modules/admin/moderation/admin-moderation.routes.ts` (254).
- **F-25** Seed `emergencyContacts` inserted with `onConflictDoNothing()` but table has no unique key (`seed.ts`), so each re-run duplicates national helplines.
- **F-26** `/openapi.json`, `/reference` and `/api/auth/open-api/generate-schema` are public in all environments (`app.ts:96-117`); documents full admin surface. Fix: disable or auth-gate outside development.
- **F-27** `GET /api/v1/ready` (`routes/v1/health.routes.ts:84-90`) is unauthenticated and opens a PG connection each call (amplification; see F-02).
- **F-28** `lib/auth/auth-handler.ts:25-28,37` emits `{code,message}` envelopes in English, inconsistent with the Bangla `{error:{...}}` envelope.
- **F-29** Suspended-user cookie on a public route that *does* run `requireAuth` is fine, but `optionalAuth` (unused) would 403 suspended users on public pages - remove or fix before use.
- **F-30** Moderation/role-delegation audit events do not store the moderator `reason` (kept only in `moderation_decisions`), and delegation revoke on an already-revoked row returns 200 without an audit row (`admin-roles.service.ts:172-180`).

##### Needs verification (not counted)
- **N-01** Better Auth built-in rate limiter: not configured in `createAuth`; default storage is in-memory per isolate on Workers -> likely ineffective for `/api/auth/*`. Verify against installed `better-auth@1.7.30` defaults.
- **N-02** `VERIFICATION_EVIDENCE` privacy relies on `R2_PUBLIC_URL` being unset (`admin-files.service.ts:32`); the code cannot detect a public bucket/custom domain bound to `arogdisha-media`. Verify bucket public-access settings; also uploaded objects are never linked to an entity and no private read endpoint exists.
- **N-03** `auth.api.verifyJWT` issuer/audience enforcement was not inspected inside better-auth; tests (`auth-transport.test.ts:377`) claim coverage of bad iss/aud - confirm by running them in CI. Also Cloudflare `observability.enabled` (`wrangler.jsonc:8`) may log OAuth callback URLs (`code`/`state`) at the platform level.

##### Verified-OK items (no finding)
- Authn: cookie + header mix -> 400; bearer must be signed; JWT 300 s, session-backed; suspension deletes sessions (`admin-users.service.ts:337-339`) and is rechecked per request; cookieCache disabled; host-only SameSite=Lax cookies.
- CSRF: cookie-authenticated mutating requests require Origin in trusted list (`lib/auth/credentials.ts:28-38`); CORS is allowlist-only with credentials (no wildcard); dev origins excluded when staging/production.
- Open redirect: `isTrustedAuthRedirect` (`auth.config.ts:143-162`) parsed-origin match, blocks `//`, backslash, control chars, encoded separators, dangerous schemes; custom scopes disabled; account linking disabled.
- Privilege escalation: `PATCH /me` strict name-only; Better Auth `update-user` path disabled and `databaseHooks.user.update` strips role/status; role/status/delegation changes ADMIN-only, self-change blocked, last-admin protected under advisory lock, actor re-verified as active ADMIN inside the lock (`admin-governance.ts`). Contribution payload keys allowlisted and `PROTECTED_KEYS` (role/status/version/isSample...) rejected.
- Scoped delegation SQL: absent scope dimension only matches unrestricted delegations; moderator delegations require at least one scope; expiry/revoked/active checked (`authorization.ts:70-117`).
- Moderation tx: review/contribution decisions run in one transaction with `FOR UPDATE`, version/updatedAt CAS, self-moderation blocked, audit + `moderation_decisions` inserted in the same transaction; approval applies staged payload (allowlisted, strict zod) with target `version` CAS, sets `NEEDS_REVERIFICATION` and clears facility `lastVerifiedAt`.
- Rating aggregates count APPROVED + non-deleted only (`reviews.repository.ts:676-696`); published-target check before listing; test prices masked to null unless sourced+verified; no maps/ETA/distance fields anywhere in DTOs (BR-037); blood-bank module exposes services/fees only, no stock/price-of-blood fields (BR-030; enforced only by moderation, not by code); doctors support multiple independent chambers with own slots/fee/phone/source (BR-031).
- Upload: MIME allowlist, size, magic-byte sniffing, random UUID key under purpose/YYYY-MM, sanitized original name, PDF forced `attachment`, cleanup on failure, audited.
- Error handler: no stack/DB message in responses; pg 23505/23503/23514 mapped to generic Bangla; logger records only name + requestId; request logger never logs headers/body/query.
- Secrets: none tracked; examples use placeholders; `.env`/`.dev.vars` ignored.
- Dependencies: `npm audit --omit=dev` -> 8 moderate, 0 high/critical, all transitive dev-tooling or frontend-tooling: `drizzle-kit` -> `@esbuild-kit/*` -> `esbuild<=0.24.2` (GHSA-67mh-4wv8-2f99, dev-server CORS), `vinext` -> `@vercel/og` -> `satori`, `fflate` (ZIP64 infinite loop). None in `apps/api` runtime path. No circular dependencies or direct DB access outside services/repositories observed; layering routes -> controller -> service -> db is followed (some admin route files call services directly, no controller; acceptable).

---------------------------------------------------------------------------

#### (c) Missing tests (prioritized; confirmed absent by reading `apps/api/tests/*`)

All existing DB tests use mocked `pg` client (SQL-string assertions). Items below need either real Postgres or at least route-level tests with a mounted app.

P1 priority
1. `GET /doctors/{id}/chambers` returns 404 for DRAFT, ARCHIVED and soft-deleted doctors (F-01) and for chambers whose facility is unpublished.
2. Public reviews: DTO never contains email/user id; `authorName` policy (F-03); approved review stays out after author edit (status PENDING) and after soft delete; rating summary excludes PENDING/REJECTED/deleted (real DB).
3. Rate-limit / Turnstile behaviour on `POST /reviews`, `POST /contributions` (once implemented), including fail-closed when secret missing in staging/production.
4. Privilege escalation via HTTP (mounted app, not unit): non-ADMIN (MODERATOR, VERIFIER, USER+delegation) calling `PATCH /admin/users/{id}/role|status`, `POST /admin/role-delegations`, `GET /admin/audit-events` -> 403; ADMIN self-demote -> 403; last-admin demotion/suspension race (two concurrent requests) -> exactly one succeeds.
5. Suspended user with still-valid cookie/bearer/JWT is rejected on `/me`, `/reviews`, `/admin/*` immediately after suspension (session deletion verified in DB).
6. Scoped delegation boundaries with real SQL: moderator delegated to upazila A cannot list/approve/reject a review or contribution of upazila B, of a doctor with chambers in two upazilas, or of a different category; expired and revoked delegations lose access; USER role with MODERATOR delegation cannot hit `/admin/doctors` (needs `doctor:manage`).
7. Contribution state machine on real DB: invalid transitions rejected (APPROVED/REJECTED/WITHDRAWN edit or withdraw -> 409; approve non-PENDING -> 409; approve with stale `expectedVersion` -> 409; concurrent owner PATCH vs moderator approve -> exactly one wins); approval + staged revision `appliedAt` + audit + decision are atomic (rollback on forced failure); approved facility/doctor/test-price change appears in public endpoints and `/me/contributions` shows APPROVED.
8. User cannot moderate own review/contribution (403) - exists only as a mocked-SQL path; add route-level test; moderator cannot approve review whose target is archived.

P2 priority
9. `PATCH /reviews/{id}` on a REJECTED review and on an unchanged payload (F-05/F-09 policy); cross-user `PATCH/DELETE /reviews/{id}` -> 403/404 at route level; duplicate review (same user+target) race with two parallel POSTs -> one 201, one 409.
10. Duplicate/volume contribution caps (F-05) once added.
11. `PATCH /me` with `role`, `status`, `email`, `id` keys -> 400 (route level); `PATCH /me` for suspended user -> 403.
12. Public search: `%`/`_`/`\` in `q` do not widen results (exists only for `/search`; add to doctors/facilities/tests/ambulances lists); search never returns DRAFT/ARCHIVED/deleted facilities, doctors, ambulances or sample records; `limit` cap.
13. Upload: spoofed Content-Type with wrong magic bytes, 5 MB+1 byte, zero byte, PDF with non-evidence purpose, evidence upload with `R2_PUBLIC_URL` set (exists), non-`directory:manage` roles (VERIFIER/USER) -> 403, path-traversal original name.
14. CORS/CSRF at route level: cookie POST with missing/foreign/`null` Origin -> 403; bearer POST without Origin allowed; disallowed origin gets no ACAO header; wildcard never echoed in staging/production.
15. Moderation of review: approve with `redactedComment`/`removeVisitContext` appears in public DTO; stale `expectedUpdatedAt` -> 409; REJECT of APPROVED review removes it from public list and summary.
16. Verification: scoped VERIFIER limited by upazila+category; doctor VERIFIED without source (F-08); `VERIFIED` requires source for facilities/prices/ambulances/contacts.
17. Env safety: `createAuth` throws without secret when `APP_ENV` unset/typo (F-07); seed refuses non-dev `APP_ENV` (F-06); wrangler config test asserting distinct Hyperdrive/bucket per env (F-04).
18. Error-handler: unknown exception and pg error produce generic body with no `stack`, SQL or column names (partially covered); suspended-account envelope consistent (F-28).
19. OpenAPI: every non-public route declares `security`; every route declares 400/401/403 where applicable; `/reference` disabled in production (F-26).
20. Business rules: blood-bank service/fee creation rejecting "blood sale" terms (BR-030, currently moderation-only); no `distanceKm`/`etaMinutes` property in any response schema (contract-level snapshot test).

## Appendix D — Database audit

#### 0. Verdict

- Schema, snapshot and SQL are mutually consistent and the migrations are purely additive. Nothing at the schema-structure level blocks integration.
- What does block a smooth integration is behavioral. Several tables and columns the Web and Admin screens depend on can never be populated or read through the API (DB-01, DB-02, DB-03).
- Nothing in the DB layer has ever run against a real PostgreSQL (DB-05), and the three Wrangler environments point at one Hyperdrive id (DB-04).
- Recommended gate: CONDITIONALLY_READY for the DB layer. Resolve DB-04 and DB-05 verification, and decide DB-01/02/03 scope, before wiring live data.

---

#### 1. Schema vs migrations consistency (CONFIRMED consistent)

Evidence:
- `drizzle/meta/_journal.json` lists 3 entries (idx 0..2, `when` strictly increasing: 1797573729005 < 1797574454275 < 1797580047674), tags match the 3 files in `drizzle/`.
- Snapshot chain: `0000.id=7dcdf071…, prevId=0000…` -> `0001.prevId=7dcdf071…` -> `0002.prevId=fc1a0435…` (unbroken). Table counts 31 / 31 / 32, enums 12 in each.
- A script (kept only in the scratchpad) loaded all 32 `PgTable` exports with `getTableConfig` and diffed against `0002_snapshot.json`. It checked table names, column names, SQL types, NOT NULL, indexes, check-constraint names, FK names, FK columns, FK `onDelete`, index uniqueness and partial `where`, and enum values. Result: no differences. The only output lines were artefacts of the script (column-level `.unique()` and falsy defaults such as `false` and `0`), not real drift.
- Cumulative SQL: `0000_overjoyed_swordsman.sql` creates 12 enums and 31 tables. `0001_harsh_stature.sql` adds `role_delegations.expires_at`. `0002_lazy_sunfire.sql` creates `jwks` and adds `reviews.updated_at` (nullable). Net: 32 tables, which equals the snapshot and the TS schema.
- No `DROP`, `ALTER ... TYPE`, `SET NOT NULL`, `RENAME`, `TRUNCATE` or `DELETE` appears anywhere in the 3 files. Migrations are additive and non-destructive. There is no rollback or down note anywhere (Drizzle has no down migrations); see DB-05.
- `drizzle.config.ts`: dialect `postgresql`, schema `./src/db/schema/index.ts`, out `./drizzle`, `strict: true`, `dbCredentials.url = process.env.DATABASE_URL ?? ""`. This is fine for `generate` and `check`. `migrate` fails fast on an empty URL. Scripts in `package.json`: `db:generate`, `db:check`, `db:migrate`, `db:seed`, `db:studio`.
- Not verifiable here: the SQL has never been executed (no psql, postgres or docker on this machine, no pglite in dependencies). Static read shows normal Drizzle output (qualified column refs in partial-index predicates and CHECKs, composite FKs referencing the `healthcare_facilities_id_type_uq` unique constraint created in the same file). I expect it to apply, but this is not proven (DB-05).

##### 1.1 Enum inventory vs `@arogdisha/contracts` (all CONFIRMED consistent)

| DB enum (`src/db/schema/enums.ts`) | Values | Contract source | Match |
|---|---|---|---|
| user_role | USER, TRUSTED_CONTRIBUTOR, VERIFIER, MODERATOR, ADMIN | `constants/auth.constant.ts` USER_ROLES | yes |
| account_status | ACTIVE, SUSPENDED | ACCOUNT_STATUSES | yes (Admin UI also has "blocked", see DB-28) |
| facility_type | hospital, clinic_diagnostic, blood_bank, pharmacy | FacilityTypeSchema | yes |
| publication_status | DRAFT, PUBLISHED, ARCHIVED | PublicationStatusSchema | yes |
| verification_status | PENDING, VERIFIED, NEEDS_REVERIFICATION, REJECTED | VerificationStatusSchema | yes |
| source_type | DGHS_REGISTRY, DGDA_MRP, PROVIDER_RATE_CARD, FIELD_VERIFICATION, OFFICIAL_WEBSITE | admin-governance validator | yes |
| weekday | SAT..FRI | WeekdaySchema | yes |
| test_category | blood, imaging, other | validators | yes |
| contribute_category | doctor, clinic, blood_bank, pharmacy, ambulance, correction | ContributeCategorySchema | yes |
| contribution_status | DRAFT, PENDING, NEEDS_REVISION, APPROVED, REJECTED, WITHDRAWN | ContributionStatusSchema | yes |
| review_target | doctor, clinic_diagnostic, blood_bank | ReviewTargetTypeSchema | yes |
| review_status | PENDING, APPROVED, REJECTED | ReviewStatusSchema | yes |

Not enums in the DB (plain `text`), validated only by Zod: `contributions.target_entity_type`, `moderation_decisions.entity_type`, `moderation_decisions.decision`, `audit_events.action`, `audit_events.entity_type`, `role_delegations.category_scope`, `emergency_contacts.category`, `files.purpose`, `test_prices.method/unit`.

##### 1.2 Table and column inventory (32 tables)

PK = `uuid default gen_random_uuid()` unless stated. All timestamps are `timestamptz`. `ts` = created_at/updated_at.

| # | Table | Columns (summary) | Notable keys / indexes / checks |
|---|---|---|---|
| 1 | users | id text PK; name, email (unique), email_verified, image, role (enum, default USER), status (enum, default ACTIVE), ts | none beyond PK/unique |
| 2 | sessions | id text; user_id FK cascade; token unique; expires_at; ip_address; user_agent; ts | idx(user_id) |
| 3 | accounts | id text; user_id FK cascade; account_id; provider_id; OAuth tokens + expiries; scope; password; ts | uq(provider_id, account_id); idx(user_id) |
| 4 | verifications | id text; identifier; value; expires_at; ts | idx(identifier) |
| 5 | jwks | id text; public_key; private_key; created_at; expires_at; alg; crv | (added in 0002) |
| 6 | role_delegations | user_id FK cascade; delegated_role enum; category_scope text; upazila_id FK restrict; granted_by_user_id FK restrict; is_active; expires_at (0001); created_at; revoked_at | idx(user_id, is_active) |
| 7 | upazilas | slug unique; name; district default 'ঠাকুরগাঁও' | |
| 8 | locations | upazila_id FK restrict; address; latitude/longitude numeric(9,6); google_maps_url; ts | |
| 9 | information_sources | name; source_type; source_url; notes; created_at | no uniqueness |
| 10 | healthcare_facilities | slug; facility_type; name; upazila_id; location_id (set null); phones; email; overview; opening_hours; photo_file_id (set null); image_alt; dghs_code; license_no; publication_status; verification_status; source_id (restrict); last_verified_at; is_sample; version; deleted_at; deleted_by (set null); ts | uq(id, facility_type); partial uq(slug) WHERE deleted_at IS NULL; idx(type, pub, deleted_at); idx(upazila_id) |
| 11 | facility_services | facility_id FK cascade; service_key; label | uq(facility_id, service_key) |
| 12 | hospital_departments | (facility_id, facility_type) composite FK cascade; name; floor_or_building; opd_hours; sort_order | CHECK facility_type = 'hospital' |
| 13 | hospital_fees | composite FK cascade; service_name; fee_bdt numeric(12,2); counter_location; source_id; last_verified_at | CHECK type = 'hospital'; CHECK fee >= 0 or null |
| 14 | hospital_visitor_steps | composite FK cascade; step_number; title; description; photo_file_id; image_alt; sort_order | CHECK type = 'hospital' |
| 15 | blood_bank_services | composite FK cascade; service_name; service_fee_bdt; source_id; last_verified_at | CHECK type = 'blood_bank'; CHECK fee >= 0 or null |
| 16 | ambulance_services | slug; name; upazila_id; location_id; phones; vehicle_type; coverage_area; published_fare_bdt; publication_status; verification_status; source_id; last_verified_at; deleted_at/by; ts | partial uq(slug); idx(pub, upazila, deleted_at); CHECK fare >= 0 or null |
| 17 | specialties | slug unique; name; icon_name; description | |
| 18 | doctors | slug; full_name; degrees; bmdc_registration; workplace; photo_file_id; image_alt; publication_status; verification_status; version; deleted_at/by; ts | partial uq(slug); partial uq(bmdc) WHERE active and not null; idx(pub, deleted_at) |
| 19 | doctor_specialties | PK(doctor_id cascade, specialty_id restrict) | |
| 20 | doctor_chambers | doctor_id cascade; facility_id (set null); chamber_name; upazila_id; location_id; serial_phone; visit_fee_bdt; is_primary; is_active; source_id; last_verified_at; version; ts | idx(doctor_id, is_active); idx(upazila_id); CHECK fee >= 0 or null |
| 21 | doctor_chamber_slots | chamber_id cascade; weekday; start_time_dhaka time; end_time_dhaka time; is_active | idx(chamber_id, weekday) non-unique; CHECK end > start |
| 22 | doctor_chamber_exceptions | chamber_id cascade; exception_date date; is_closed; override_start_time; override_end_time; note | uq(chamber_id, exception_date); CHECK override |
| 23 | medical_tests | slug unique; category; name; short_name; keywords text[] | |
| 24 | test_prices | (facility_id, facility_type) composite FK cascade; test_id restrict; method; price_bdt; unit; verification_status; source_id; last_verified_at; version; updated_at | uq(facility_id, test_id); idx(test_id, price_bdt); CHECK type IN (hospital, clinic_diagnostic); CHECK price >= 0 or null |
| 25 | test_price_history | test_price_id FK restrict; previous/new price; source_id; changed_by_user_id restrict; recorded_at | idx(test_price_id, recorded_at) |
| 26 | contributions | submitted_by_user_id restrict; category; target_entity_type text; target_entity_id uuid (no FK); status; source_note; version; ts | idx(user, status); idx(status) |
| 27 | staged_revisions | contribution_id unique FK cascade; base_version; proposed_payload jsonb; diff_summary jsonb; applied_at | one revision per contribution |
| 28 | reviews | author_user_id restrict; target_type enum; target_id uuid (no FK); rating smallint; visit_context; comment; redacted_comment; status; deleted_at/by; created_at; updated_at (nullable, 0002); published_at | idx(target_type, target_id, status, deleted_at); CHECK rating BETWEEN 1 AND 5 |
| 29 | moderation_decisions | entity_type text; entity_id uuid; moderator_user_id restrict; decision text; reason text; created_at | idx(entity_type, entity_id) |
| 30 | audit_events | actor_user_id (nullable, restrict); action; entity_type; entity_id text; metadata jsonb; created_at | idx(entity_type, entity_id); idx(created_at) |
| 31 | emergency_contacts | upazila_id (nullable); title; phone; category text; is_24_7; source_id; last_verified_at | no unique, no ts, no status |
| 32 | files | uploaded_by_user_id restrict; object_key unique; original_name; mime_type; size_bytes int; purpose text; created_at | |

---

#### 2. Findings

Format: ID, severity, evidence, failure scenario, minimal fix (migration change stated exactly where one is needed).

##### P1

**DB-01 (P1) `moderation_decisions` is write-only, so submitters and admins never see the reason for a decision.**
- Evidence: `grep -rn moderationDecisions apps/api/src` finds only inserts: `modules/admin/moderation/moderation-decisions.service.ts:187` and `modules/admin/verification/admin-verification.service.ts:216`. No `select` anywhere. `ContributionSummary` / `toContributionDetail` (`modules/contributions/contributions.dto.ts:8-45`) carry no reason or decision note. `MyReviewItem` (`reviews.dto.ts:6-21`) has none either. `recordDecision` writes the `audit_events` row with no `metadata` (`moderation-decisions.service.ts:193-198`), so even the audit log loses the reason.
- Scenario: a moderator requests revision with reason "Add source", and the contributor's `/account/contributions` page (Web type `AccountContributionItem.note`) shows nothing. BR-024 and BR-034 (iterate and resubmit) cannot work. An admin has no way to read the decision history either.
- Fix: no migration. Add a read path that returns the latest `moderation_decisions` row (decision, reason, created_at) per contribution and per review, in `/me/contributions/:id`, `/me/reviews` and the admin queue DTOs. Also pass `metadata: { reason, decision }` in `recordDecision`. Optional index for lookups: `CREATE INDEX moderation_decisions_entity_created_idx ON moderation_decisions (entity_type, entity_id, created_at DESC);`

**DB-02 (P1) Several tables have no admin write path at all (data can only enter via SQL), and one is unused by the whole API.**
- Evidence (symbol use by module, `grep -rln`): `hospitalDepartments`, `hospitalFees`, `hospitalVisitorSteps` appear only in `modules/hospital/hospital.service.ts` (reads). `bloodBankServices` only in `modules/blood-banks/blood-banks.service.ts` (reads). `facilityServices` only in `modules/facilities/facilities.service.ts` (read). `doctorChamberExceptions` appears in no module (neither read nor write). Admin route inventory (`modules/admin/directory/*.routes.ts`): `POST /chambers` only (no PATCH/DELETE for chambers or slots), `POST /ambulances` and `POST /emergency` only (no update or archive), no endpoint for specialties update, tests update, sources update. Admin Web types already model editors for these (`apps/admin/types/admin.type.ts` `HospitalDepartmentDraft`, `HospitalVisitorStepDraft`, `AdminChamberDraft`, `ServicePriceRow`). `docs/backend/FRONTEND_API_MAPPING.md` also lists "Chamber update/removal endpoints missing" and "No Admin ambulance detail/update/archive".
- Scenario: the Admin hospital editor, blood-bank service editor and doctor chamber editor can save nothing in production. Public `/hospital/fees`, `/hospital/departments`, `/blood-banks/:id/fees` return empty lists until someone runs SQL. `ambulance_services.deleted_at` can never be set because no archive route exists.
- Fix: no migration needed for the tables themselves. Either add the write endpoints (with audit and `version` checks) or explicitly descope the editors for this phase and record it in the integration plan. `doctor_chamber_exceptions` should be either exposed (public chamber DTO plus an admin route) or noted as deferred.

**DB-03 (P1) Provenance and freshness columns that can never be populated, so every record in these tables shows as stale.**
- Evidence: `lastVerifiedAt` is written only in `admin-verification.service.ts:90-95, 208` (facility, ambulance, test_price, emergency_contact) and cleared in `price-history.service.ts:67` and `contribution-approval.service.ts:105`. Nothing ever sets `doctor_chambers.last_verified_at`, `hospital_fees.last_verified_at` or `blood_bank_services.last_verified_at`. The verification `entityType` enum is only `doctor | facility | ambulance | test_price | emergency_contact` (`packages/contracts/src/validators/admin-governance.validator.ts:62-68`). Doctor verification (`admin-verification.service.ts:98-108`) writes only `verificationStatus`, `version`, `updatedAt` and silently discards `input.sourceId` and `lastVerifiedAt`, yet still inserts a `moderation_decisions` row and an audit event (lines 216-231). The `doctors` table has no `source_id` or `last_verified_at` column, although the Admin doctor editor has `sourceUrl` (`AdminDoctorEditorData.sourceUrl`).
- Scenario: `isRecordStale(null)` returns true (`facilities.service.ts:17-22`), so every chamber schedule, hospital fee and blood-bank fee is permanently flagged stale. BR-014 (per-chamber source and verification history), BR-015 (display last_verified_at), BR-006 (approval requires evidence metadata) are not satisfiable.
- Fix: add `doctor_chamber`, `hospital_fee`, `blood_bank_service` to the verification entity types and write `source_id` and `last_verified_at` in the same transaction. Migration (additive): `ALTER TABLE doctors ADD COLUMN source_id uuid REFERENCES information_sources(id) ON DELETE restrict, ADD COLUMN last_verified_at timestamptz;` and `ALTER TABLE doctor_chambers ADD COLUMN verification_status verification_status NOT NULL DEFAULT 'PENDING';`. For doctors, either use the new columns or reject `sourceId` in the verification payload; do not accept and drop it.

**DB-04 (P1, needs verification of intent) Default, staging and production Wrangler environments all use the same Hyperdrive id and R2 bucket.**
- Evidence: `apps/api/wrangler.jsonc:13, 35, 57` all carry `"id": "43a3e43f73a74fd7a4854838314d4fc7"`. The same `arogdisha-media` bucket name appears in the default, staging and production blocks. If this is not a placeholder, staging traffic reads and writes the production database, and a local `wrangler dev` without `DATABASE_URL` falls back to `env.HYPERDRIVE` (`src/db/client.ts:28-32`), i.e. the shared database.
- Fix: create separate Neon branches and Hyperdrive configs per environment and put the real ids in the staging and production blocks (the default block should use `localConnectionString` only). Confirm with the owner whether these are placeholders.

**DB-05 (P1) No test has ever touched a real PostgreSQL, and the migrations have never been applied anywhere.**
- Evidence: `tests/helpers/pg-fixture.ts` replaces `Client.query` with canned rows (`vi.spyOn(client, "query").mockImplementation(...)`). 7 test files use it. No pglite, testcontainers, pg-mem or `TEST_DATABASE_URL` anywhere (grep over all package.json and ts). There is no `.github` directory, so no CI service container either. `docs/backend/DEVELOPMENT_PROGRESS.md:22,97,101` states external Neon migration was not run. `tests/db-config.test.ts:41-68` only checks a hard-coded list of 31 table symbols (`toHaveLength(31)` on a literal array), so it cannot detect drift; it is already stale (there are 32 tables, `jwks` is missing from the list).
- Not covered by any test: unique and partial-unique violations (23505), FK restrict, composite FK type mismatch, CHECK constraints, advisory locks (`pg_advisory_xact_lock` in `review-submission.service.ts:19`, `admin-governance.ts:8`), `FOR UPDATE` serialization, transaction rollback atomicity (price + history + audit; decision + entity update + audit), partial-index predicates, `ON CONFLICT` targets, `numeric` string round-trips, `time` columns, timezone behavior.
- Fix: add a scripted test DB. Minimum: a Vitest global setup that reads `TEST_DATABASE_URL` (a local container or a throwaway Neon branch, never the shared one), runs `drizzle-kit migrate` (or the drizzle migrator on `./drizzle`), truncates between tests, and skips with a clear message when unset. Add a CI job with a `postgres:16` service. Add a migration-drift test that fails when `drizzle-kit check` or `generate --dry-run` reports changes. Add a short runbook for rollback (restore from Neon branch/point-in-time, since Drizzle has no down migrations).

##### P2

**DB-06 (P2) Test price uniqueness ignores method and unit; a second method silently overwrites the first, and unit is optional (BR-008, BR-009).**
- Evidence: `diagnostics.schema.ts:76-79` unique index is `(facility_id, test_id)` only. `upsertAdminTestPrice` (`admin-tests.service.ts:88-111`) looks up by `(facilityId, testId)` and, if found, calls `updateTestPriceWithHistory` which overwrites `method` and `unit` on the same row (`price-history.service.ts:44-46, 61-65`). `AdminTestPriceUpsertSchema.unit` is `nullable().optional()` (`admin-directory.validator.ts:132`), and `test_prices.unit` is nullable.
- Scenario: a clinic has Digital X-Ray 600 and Analog X-Ray 400 for the same `medical_tests` row. Adding the second does an "update" to the first, with a history row that looks like a price change 600 -> 400. A price can also be stored with no unit, contradicting BR-008.
- Fix (choose one and document): (a) model methods as separate `medical_tests` rows (no migration; add a validator note and test), or (b) migration: `DROP INDEX test_prices_facility_test_uidx; CREATE UNIQUE INDEX test_prices_facility_test_method_unit_uidx ON test_prices (facility_id, test_id, coalesce(method,''), coalesce(unit,''));` and update the upsert lookup and `onConflictDoNothing` target accordingly. For BR-008: `ALTER TABLE test_prices ADD CONSTRAINT test_prices_unit_required_chk CHECK (price_bdt IS NULL OR unit IS NOT NULL);` and make `unit` required in the validator when `priceBdt` is present. Existing rows with price and null unit must be backfilled first.

**DB-07 (P2) Reviews: "one review per user per target" exists only as application logic, and the user-scoped queries have no matching index.**
- Evidence: no unique constraint on `reviews` (`contributions.schema.ts:88-96` has one check and one index). Uniqueness relies on `pg_advisory_xact_lock(hashtextextended(...))` plus select-then-insert (`review-submission.service.ts:17-42`). Hash collisions on the 64-bit key only cause extra serialization, but any future code path that inserts a review without this function (a seed, an import, another service) can create duplicates. Queries by author (`reviews.repository.ts:152-172`, `WHERE author_user_id = ? AND deleted_at IS NULL ORDER BY created_at DESC`) and by status for the moderation queue (`moderation-queue.service.ts:32-45`, `WHERE status = ? AND deleted_at IS NULL ORDER BY created_at DESC`) have no usable index (the only index starts with `target_type`).
- Fix (additive migration): `CREATE UNIQUE INDEX reviews_active_author_target_uidx ON reviews (author_user_id, target_type, target_id) WHERE deleted_at IS NULL;` (pre-check for duplicates before applying), `CREATE INDEX reviews_author_created_idx ON reviews (author_user_id, created_at DESC) WHERE deleted_at IS NULL;`, `CREATE INDEX reviews_status_created_idx ON reviews (status, created_at DESC) WHERE deleted_at IS NULL;`. Map `23505` on the first to the existing 409 message.

**DB-08 (P2) Chamber slots are not unique and may overlap.**
- Evidence: `doctors.schema.ts:155-158` index `doctor_chamber_slots_chamber_day_idx (chamber_id, weekday)` is non-unique, and the only constraint is `end > start`. `createAdminChamber` inserts up to 21 slots without checking duplicates or overlaps (`admin-chambers.service.ts:79-88`); the Zod schema does not check overlaps either.
- Scenario: two identical Saturday 16:00-20:00 slots render twice on the public schedule.
- Fix (additive): `CREATE UNIQUE INDEX doctor_chamber_slots_uidx ON doctor_chamber_slots (chamber_id, weekday, start_time_dhaka);` For true overlap protection: `CREATE EXTENSION IF NOT EXISTS btree_gist; ALTER TABLE doctor_chamber_slots ADD CONSTRAINT doctor_chamber_slots_no_overlap EXCLUDE USING gist (chamber_id WITH =, weekday WITH =, timerange(start_time_dhaka, end_time_dhaka) WITH &&) WHERE (is_active);` (needs a `timerange` range type, i.e. a small custom range type or `tsrange` cast; confirm Neon allows the extension). Also reject overlaps in the Zod refine.

**DB-09 (P2) Seeds are not idempotent, the production guard is weak, and sample data cannot be identified outside one table.**
- Evidence: `seed.ts:16-20` blocks only when `APP_ENV` (or `NODE_ENV` if unset) equals `"production"`. With neither set it defaults to "development" and will seed whatever `DATABASE_URL` points to, including `staging` or a production URL. `.onConflictDoNothing()` with no conflict target on tables without a unique key does nothing: `information_sources` (`seed-fixtures.ts:44-50`, a new source on every run), `emergency_contacts` (`seed.ts:93`, `seed-phase07-fixtures.ts:194`), `hospital_departments`, `hospital_fees` (`seed-fixtures.ts:99-109`, executed on every run because the insert is outside the "hospital exists" check). Reference data (upazilas, specialties, tests, national helplines) and fake sample fixtures are one script, so reference data cannot be seeded alone in an environment where sample data is not wanted. `is_sample` exists only on `healthcare_facilities`; sample doctors, chambers, tests, prices, ambulances, reviews and the `sample-user-phase08` user have no marker, and `isSample` is neither filtered nor exposed by any public DTO (grep shows it only in `contributions.validation.ts:30`).
- Scenario: a second `db:seed` produces duplicate departments, fees, sources and emergency contacts. Running the seed against a populated shared database publishes fake "(নমুনা)" doctors and ambulances that look like real records.
- Fix: no migration for the guard. Require an explicit `ALLOW_DEV_SEED=1` plus a host allowlist (`localhost` / a named dev Neon branch), and fail when `APP_ENV` is unset. Split reference seed from sample seed. Give the keyless inserts natural keys (additive migration: `CREATE UNIQUE INDEX emergency_contacts_phone_title_uidx ON emergency_contacts (phone, title);`, `CREATE UNIQUE INDEX hospital_departments_fac_name_uidx ON hospital_departments (facility_id, name);` etc.) or guard with a select. Add `is_sample boolean NOT NULL DEFAULT false` to `doctors` and `ambulance_services` (and optionally expose it so the Web `isSample` field on `ClinicDirectoryItem` can be fed).

**DB-10 (P2) Audit and decision tables are append-only only by convention, and audit rows are thin.**
- Evidence: `docs/backend/DATABASE_SCHEMA.md` section 4 states the application role should have INSERT and SELECT only on `audit_events` and `test_price_history`. No migration contains `REVOKE`, `GRANT`, triggers or rules, so nothing enforces it (BR-028 "immutable"). Many audit inserts carry no `metadata` (e.g. all `*_CREATED/UPDATED/ARCHIVED` events and moderation decisions; only `price-history.service.ts:96-101` and `admin-users.service.ts:155` write metadata). There is no actor-role snapshot, so the Admin audit page type `AdminAuditLogRow.actorRole` can only show the user's current role. `audit_events` has indexes `(entity_type, entity_id)` and `(created_at)`, but the admin list filters by `actor_user_id` and `action` (`admin-audit.service.ts:26-38`) with no supporting index. `entity_id` is `text` here but `uuid` in `moderation_decisions`.
- Fix (additive): `CREATE INDEX audit_events_actor_created_idx ON audit_events (actor_user_id, created_at DESC); CREATE INDEX audit_events_action_created_idx ON audit_events (action, created_at DESC);`. Optional `ALTER TABLE audit_events ADD COLUMN actor_role user_role;`. Add a trigger to block UPDATE and DELETE: `CREATE FUNCTION forbid_mutation() RETURNS trigger AS $$ BEGIN RAISE EXCEPTION 'append-only table'; END $$ LANGUAGE plpgsql; CREATE TRIGGER audit_events_immutable BEFORE UPDATE OR DELETE ON audit_events FOR EACH ROW EXECUTE FUNCTION forbid_mutation();` (same for `moderation_decisions`, `test_price_history`). Or ship the role-grant script in the runbook.

**DB-11 (P2) Admin PATCH on doctors and facilities has no optimistic concurrency, and edits do not invalidate verification.**
- Evidence: `expectedVersion` exists only in test-price (`admin-directory.validator.ts:134`), contribution update and moderate (`community.validator.ts:135, 194`) and governance (`admin-governance.validator.ts:79`). `updateAdminDoctor` (`admin-doctors.service.ts:93-131`) and `updateAdminFacility` (`admin-facilities.service.ts:154-198`) take `FOR UPDATE`, then set `version: existing.version + 1` (doctors) or `version + 1` (facilities) with no client version to compare. Last write wins and the `version` column is decorative for these two. Contribution approval, by contrast, correctly bumps verification: `contribution-approval.service.ts:101-106` sets `NEEDS_REVERIFICATION` and `lastVerifiedAt = null`. An admin PATCH of name, phones or opening hours leaves `verification_status = VERIFIED` and the old `last_verified_at`.
- Scenario: two admins edit the same facility; the second silently overwrites the first. A verified clinic whose phone number was changed still shows "verified" with an old date.
- Fix: add `expectedVersion` to `AdminDoctorUpdate` and `AdminFacilityUpdate` and put `AND version = :expected` in the `WHERE`. When identity or contact fields change, set `verification_status = 'NEEDS_REVERIFICATION'` and clear `last_verified_at` (same behavior as the contribution path). No migration.

**DB-12 (P2) `emergency_contacts` lacks the lifecycle columns every other public directory table has.**
- Evidence: `contributions.schema.ts:100-113` has no `publication_status`, `verification_status`, `deleted_at`, `created_at`, `updated_at`, `version`, and no unique key. `createAdminEmergencyContact` (`admin-emergency.service.ts:63-93`) makes a record immediately public. All reads (`emergency.service.ts:15-58`, `search.repository.ts:205-232`, `home.service.ts` count) have no publication filter. There is no update or archive route. `hospital.service.ts:111-129` (`listHospitalContacts`) returns every emergency contact with no limit and no filter by hospital. Contribution targeting of `emergency_contact` hard-codes version 1 (`contribution-target.service.ts:44-49`).
- Scenario: a wrong helpline number cannot be unpublished or corrected through the API. BR-002 (only PUBLISHED data public) cannot be applied.
- Fix (additive): `ALTER TABLE emergency_contacts ADD COLUMN publication_status publication_status NOT NULL DEFAULT 'PUBLISHED', ADD COLUMN verification_status verification_status NOT NULL DEFAULT 'PENDING', ADD COLUMN deleted_at timestamptz, ADD COLUMN created_at timestamptz NOT NULL DEFAULT now(), ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now(), ADD COLUMN version integer NOT NULL DEFAULT 1;` plus `CREATE UNIQUE INDEX emergency_contacts_active_uidx ON emergency_contacts (phone, title) WHERE deleted_at IS NULL;`. Then filter reads on `PUBLISHED AND deleted_at IS NULL`, and add `LIMIT` to the hospital-contacts query.

**DB-13 (P2) Polymorphic references and status-like text columns are unconstrained at the DB level.**
- Evidence: `contributions.target_entity_type text` and `target_entity_id uuid` (`contributions.schema.ts:32-33`) have no CHECK, no FK, and no rule that both are null or both are set. `reviews.target_id` has no FK (per-type FK is impossible, but there is no trigger either). `moderation_decisions.entity_type` and `decision` are free text and `entity_id` is uuid, while `audit_events.entity_id` is text. `role_delegations.delegated_role` is the full `user_role` enum, so the DB would accept an `ADMIN` or `USER` delegation (the Zod schema allows only TRUSTED_CONTRIBUTOR, VERIFIER, MODERATOR, `admin-governance.validator.ts:112-115`), and `category_scope` is free text.
- Scenario: a script or future route writing an unexpected `target_entity_type` creates rows that the approval and scope logic cannot resolve (they `safeParse` and throw a 409); an ADMIN delegation row would be honoured by the scope functions only if code allowed it, but nothing in the DB prevents it.
- Fix (additive, after verifying existing values): `ALTER TABLE contributions ADD CONSTRAINT contributions_target_chk CHECK ((target_entity_type IS NULL AND target_entity_id IS NULL) OR (target_entity_type IN ('doctor','clinic_diagnostic','blood_bank','pharmacy','ambulance','hospital','test_price','emergency_contact') AND target_entity_id IS NOT NULL));` `ALTER TABLE role_delegations ADD CONSTRAINT role_delegations_role_chk CHECK (delegated_role IN ('TRUSTED_CONTRIBUTOR','VERIFIER','MODERATOR'));` `ALTER TABLE role_delegations ADD CONSTRAINT role_delegations_category_chk CHECK (category_scope IS NULL OR category_scope IN ('doctor','clinic','blood_bank','pharmacy','ambulance','correction'));` `ALTER TABLE moderation_decisions ADD CONSTRAINT moderation_decisions_decision_chk CHECK (decision IN ('APPROVED','REJECTED','NEEDS_REVISION','VERIFIED','PENDING','NEEDS_REVERIFICATION'));` Keep the table for entity_type text but document the allowed set.

**DB-14 (P2) The contribution approval pipeline cannot publish new records or service-level data, so many staged revisions can only be rejected.**
- Evidence: `applyContributionRevision` (`contribution-approval.service.ts:55-145`) handles only `doctor` (name, degrees, BMDC, workplace), facility types (name, phones, email, overview, hours, DGHS code, license) and `test_price` (priceBdt). Both patch schemas are `.partial().strict()`. Anything else, including a contribution with no `targetEntityId` (new doctor, new clinic, new ambulance), `ambulance` or `emergency_contact` targets, blood-bank service fees, or chambers/schedules, hits `throw unsupportedRevision()` (a 409). `getPublishedTargetVersion` returns a hard-coded `1` for ambulance and emergency contact (`contribution-target.service.ts:33-49`), so their `base_version` conflict check is meaningless. The Web contribute forms collect `DoctorChamberDraft` and `ServiceFeeDraft` payloads (`apps/web/types/contribute.type.ts`) that no approval step can apply.
- Fix: no schema change. Decide scope for the integration phase: either keep "approve means a human then enters it in Admin" and say so in the UI and docs, or add apply handlers for new records. If ambulance and emergency contacts stay contribution targets, give them `version integer NOT NULL DEFAULT 1` (the emergency one comes with DB-12) so the base-version check works.

**DB-15 (P2) Fields shown or collected by the Web and Admin UIs that have no column.**
Only items in the current scope that are visible in the type files and mocks:
| UI field | Where | Gap |
|---|---|---|
| Blood bank sub-type "transfusion-center" vs "blood-bank" | `apps/web/types/blood-bank.type.ts` `BloodBankFacilityType` | no column; facility_type has only `blood_bank` |
| Blood bank terms and conditions list, registration note | same file `termsAndConditions`, `registrationNote` | no column or table |
| Unit/basis for fees (`unitOrType`) | `contribute.type.ts` `ServiceFeeDraft.unitOrType` | `hospital_fees`, `blood_bank_services`, `ambulance_services.published_fare_bdt` have no `unit` column (BR-008) |
| Effective date of a price/fee | `AdminTestPriceInitialData.effectiveDate`, `ServiceFeeDraft.effectiveNote` | no persisted field (docs also note this) |
| Multi-image gallery with captions | `apps/web/mocks/gallery.mock.ts` (clinic, blood bank, doctor) | only one `photo_file_id` per facility/doctor; no gallery/media table (docs describe it as "depends on approved media") |
| Doctor source URL | `AdminDoctorEditorData.sourceUrl` | `doctors` has no `source_id` (see DB-03) |
| Hospital building fields, regulatory body, preparation checklist, quick links | `apps/web/types/hospital.type.ts`, `hospital-guide.type.ts` | no column or table; may be intended as static local content (docs say "Keep general visitor education local"); needs product decision |
| Which hospital is the primary one | `hospital.service.ts:18-31` picks "oldest PUBLISHED hospital by created_at" | no `is_primary`/district-hospital flag; deleting or re-creating the first row silently changes the guide |
- Fix: product decisions first. Candidate additive migrations: `ALTER TABLE hospital_fees ADD COLUMN unit text;`, `ALTER TABLE blood_bank_services ADD COLUMN unit text;`, `ALTER TABLE ambulance_services ADD COLUMN fare_basis text;`, `ALTER TABLE healthcare_facilities ADD COLUMN facility_subtype text;`, a `facility_media` table (facility_id, file_id, caption, alt, status, sort_order) only if galleries are in scope. Do not add anything for content the owner keeps static.

**DB-16 (P2, needs product decision) Public reviews expose the reviewer's account name.**
- Evidence: `reviews.repository.ts:75` and `reviews.service.ts:50` return `users.name` (Google profile name) as `authorName`; `findApprovedDoctorReviews` omits it. BR-025 says public displays must never expose contributor personal identifiers. There is no display-name or anonymous-alias column and no per-user preference table, and the Web account settings has "local preference controls" with no server persistence contract (`FRONTEND_API_MAPPING.md`).
- Fix: owner decision. If real names are not acceptable, add `ALTER TABLE users ADD COLUMN public_display_name text;` (or `reviews.display_alias text`) and use it, defaulting to a masked name (first name plus initial).

##### P3

**DB-17 (P3) Missing indexes for foreign keys and common sorts.**
- Unindexed FK columns used in joins or in cascade/set-null lookups: `healthcare_facilities.location_id/source_id/photo_file_id`, `doctor_chambers.facility_id/source_id/location_id` (the public `facilityId` doctor filter at `doctors.repository.ts:73-75` and the `ON DELETE SET NULL` scan), `doctors.photo_file_id`, `test_prices.source_id`, `contributions.target_entity_id`, `ambulance_services.location_id/source_id`, `files.uploaded_by_user_id`, `role_delegations.granted_by_user_id`.
- Contributions: list by user orders by `created_at` (`contributions.repository.ts:19-26`) and the queue filters by status then orders by `created_at` (`moderation-queue.service.ts:63-71`); the existing indexes are `(submitted_by_user_id, status)` and `(status)`.
- Fix (additive): `CREATE INDEX doctor_chambers_facility_idx ON doctor_chambers (facility_id); CREATE INDEX contributions_status_created_idx ON contributions (status, created_at DESC); CREATE INDEX contributions_user_created_idx ON contributions (submitted_by_user_id, created_at DESC);` plus the FK indexes you actually join on. At Thakurgaon scale (hundreds to low thousands of rows) none of this is urgent.

**DB-18 (P3) `ILIKE '%q%'` everywhere, wildcards unescaped in 8 of 9 list endpoints, no trigram index.**
- Evidence: only `search.service.ts:14-18` escapes `\`, `%`, `_`. The unescaped patterns are `facilities.service.ts:48-54`, `doctors.repository.ts:43-52`, `tests.service.ts:44-51`, `ambulances.service.ts:55-70`, `admin-users.service.ts:47-50`, `admin-test-prices.repository.ts:121-129`. A query of `%` or `_` matches every row. Leading-wildcard `ILIKE` cannot use a b-tree, so each is a sequential scan.
- Fix: share `escapeLike` from `search.service.ts` via `utils/query.ts`, and if data grows add `CREATE EXTENSION pg_trgm; CREATE INDEX healthcare_facilities_name_trgm ON healthcare_facilities USING gin (name gin_trgm_ops);` (same for `doctors.full_name`, `medical_tests.name`).

**DB-19 (P3) Dashboard and home do 13 and 10 serial queries, and every list does a separate `count(*)`.**
- Evidence: `admin-dashboard.service.ts:43-139` and `home.service.ts:44-85` use `Promise.all` over a single `pg.Client` (`db/client.ts:44-46`). `pg` queues queries on one connection, so they run one after another, each a round trip through Hyperdrive. Every paginated list does `count(*)` then `select ... limit` (e.g. `facilities.service.ts:60-70`). Under Hyperdrive default read caching (`docs/backend/DATABASE_SCHEMA.md` section 2), home counts can be stale for the cache TTL.
- Fix: one aggregate query per dashboard (`count(*) FILTER (WHERE ...)`) and one for home counts; optionally `count(*) OVER()` for lists. No migration.

**DB-20 (P3) `updated_at` is not maintained by the database, and `reviews.updated_at` is nullable and doubles as the concurrency token.**
- Evidence: no `$onUpdate` and no triggers; correctness depends on every service writing `updatedAt: new Date()`. I checked all 21 `.update(` call sites (`grep -rn "\.update(" modules`): all set it where the table has the column. `reviews.updated_at` was added nullable in 0002 and the moderation optimistic check compares `Date.parse(expectedUpdatedAt)` to `updatedAt ?? publishedAt ?? createdAt` truncated to milliseconds, forcing `Math.max(Date.now(), prev + 1)` hacks (`moderation-decisions.service.ts:60-62`, `reviews.service.ts:171-179`). `reviews` is the only mutable core table without `version`. `locations.updated_at` is never updated (a new row is inserted per edit, see DB-23).
- Fix: additive `ALTER TABLE reviews ADD COLUMN version integer NOT NULL DEFAULT 1;` and move the moderation check to `version`. Optional shared `set_updated_at()` trigger on the tables that have the column.

**DB-21 (P3) Missing CHECK constraints (defense in depth for what Zod already enforces).**
- `version >= 1` (facilities, doctors, chambers, test_prices, contributions, staged_revisions.base_version); phone format (phones are `text`, validated only as `max(30)` in `admin-directory.validator.ts:98-99, 165-166, 179`); latitude/longitude range (`numeric(9,6)` accepts values up to 999.999999); `step_number > 0`; `size_bytes > 0`; `deleted_at IS NULL OR publication_status = 'ARCHIVED'` (the PATCH route can set `ARCHIVED` without `deleted_at`, and the archive route sets both); slug format; `doctor_chambers.facility_id` can reference a blood bank or pharmacy (should be hospital or clinic_diagnostic; the upazila match is checked only at creation, `admin-chambers.service.ts:36-49`); `PUBLISHED` rows may have `verification_status = 'REJECTED'` (public DTOs expose the status, but the DB allows it).
- Fix: add the cheap ones in one additive migration after checking existing data, e.g. `ALTER TABLE healthcare_facilities ADD CONSTRAINT healthcare_facilities_version_chk CHECK (version >= 1);`, `ALTER TABLE locations ADD CONSTRAINT locations_coords_chk CHECK ((latitude IS NULL OR latitude BETWEEN -90 AND 90) AND (longitude IS NULL OR longitude BETWEEN -180 AND 180));`.

**DB-22 (P3) Delete behavior inventory; a few cascades are broader than the soft-delete policy implies.**
- Soft-delete is the only delete path in code for facilities, doctors, ambulances and reviews (`deleted_at` + partial unique slug indexes), and no route hard-deletes them. These are the DB-level rules if someone does it in SQL or a future route:
  - `healthcare_facilities` delete: cascades `facility_services`, `hospital_departments`, `hospital_fees`, `hospital_visitor_steps`, `blood_bank_services`, `test_prices` (stopped by `test_price_history ON DELETE RESTRICT` only for prices that have history); sets null on `doctor_chambers.facility_id`. Result: published fee data disappears, and a facility with any price history cannot be deleted at all (inconsistent).
  - `doctors` delete: cascades `doctor_chambers` (and their slots and exceptions) and `doctor_specialties`; `reviews.target_id` and `contributions.target_entity_id` are left dangling (no FK).
  - `users` delete: cascades `sessions`, `accounts`, `role_delegations` (loses governance history), but is blocked by `audit_events`, `reviews`, `contributions`, `files`, `moderation_decisions`, `role_delegations.granted_by`, `test_price_history` (all RESTRICT). Combined with `GET/PATCH /me` only, there is no account-deletion or anonymisation path ("awaiting policy approval" in `FRONTEND_API_MAPPING.md`).
  - Audit-type tables are never cascaded away: `audit_events.actor_user_id` is RESTRICT, which is the correct choice.
- Fix: no urgent change. When deletion is introduced, prefer anonymisation (null name and email, keep id) over delete for users, and switch the composite child FKs to `RESTRICT` if hard-delete of facilities must be blocked.

**DB-23 (P3) Every facility address edit inserts a new `locations` row and orphans the old one.**
- Evidence: `facility-location.service.ts:35-61` inserts a replacement location whenever address, maps URL or upazila changes; nothing deletes the previous row. `locations.updated_at` is never touched. Chambers and ambulances do the same on create (`admin-chambers.service.ts:52-58`, `admin-emergency.service.ts:21-33`).
- Fix: either update in place or accept versioned locations and add a cleanup job: `DELETE FROM locations l WHERE NOT EXISTS (SELECT 1 FROM healthcare_facilities f WHERE f.location_id = l.id) AND NOT EXISTS (... doctor_chambers ...) AND NOT EXISTS (... ambulance_services ...)`.

**DB-24 (P3) Documentation and test drift on table count.**
- `docs/backend/DATABASE_SCHEMA.md`, `ER_DIAGRAM.md` and `DEVELOPMENT_PROGRESS.md:22` say 31 tables; the schema has 32 (`jwks` from Better Auth's JWT plugin, `0002_lazy_sunfire.sql`). `ER_DIAGRAM.md` has no `jwks`, `moderation_decisions`/`audit_events` relations to entities, or `staged_revisions` FKs. `tests/db-config.test.ts:41-68` repeats the stale 31 (DB-05).
- Fix: update the three docs and replace the literal-list test with a count derived from `getTableConfig` over the schema exports compared to `meta/_journal.json` snapshot.

**DB-25 (P3) A request can open two database connections.**
- Evidence: `authentication.ts:31-33` opens a connection when no `db` is on the context. When `optionalAuth` resolves no session it calls `return await next()` (line ~44) without `c.set("db", db)` (the set happens only on line 51 after a successful resolve), so `catchAsyncWithDb` (`utils/catchAsync.ts:10-13`) opens a second connection while the first is still open until `finally`.
- Fix: `c.set("db", db)` before the early `next()` in the unresolved branch.

**DB-26 (P3) No retention or cleanup for expiring tables.**
- `sessions`, `verifications` (OTP/OAuth state), `jwks` (rotates every 30 days, `auth.ts:106`) and expired `role_delegations` accumulate; the docs say they "expire via `expires_at`" but no job or cron deletes them (Cron triggers are listed as deferred in `ARCHITECTURE.md`). The doc note on staleness (`isStale`) is computed per request, which is fine.
- Fix: a scheduled `DELETE FROM sessions WHERE expires_at < now() - interval '7 days'` (and `verifications`), or rely on Better Auth's cleanup; index `sessions(expires_at)` and `verifications(expires_at)` if run.

**DB-27 (P3) File metadata and R2 consistency gaps.**
- `files.purpose` is free text (`storage.schema.ts`) while the service branches on specific strings (e.g. `VERIFICATION_EVIDENCE`, `admin-files.service.ts:31-36`). `deleteAdminFile` (`admin-files.service.ts:92-110`) deletes the row inside a transaction and then deletes the R2 object before commit; if the commit fails the DB row survives with a missing object, and `ON DELETE SET NULL` quietly removes the photo from any doctor, facility or step that used it (no "in use" check). There is no status or checksum column.
- Fix: `ALTER TABLE files ADD CONSTRAINT files_purpose_chk CHECK (purpose IN (...))` once the purpose set is fixed; check usage before delete (or soft-delete via `deleted_at`).

**DB-28 (P3) Admin UI states with no backing value.**
- `ManagedUserAccountStatus` includes `"blocked"` (`apps/admin/types/admin.type.ts`), but `account_status` has only `ACTIVE | SUSPENDED`. `ManagedUserAccountType` includes `institution_rep` and `trusted_verifier` (`packages/contracts/src/validators/user.validator.ts:9-14`), but there is no institution-representative role or facility ownership column. `ManagedUserRecord.area` has no column on `users` (only delegations carry upazila). `AdminReviewRow.entityCategory` allows `"hospital"` but `review_target` has no `hospital`.
- Fix: reconcile in the integration mapping (the docs already say "Reconcile UI account categories with actual server roles"). Do not add enum values unless the owner confirms the product need.

**DB-29 (P3) Minor unbounded or ambiguous queries.**
- Unbounded: `listHospitalContacts` (DB-12), `listAdminMedicalTests` and `listAdminSpecialties` (`admin-tests.service.ts` end of file, `admin-doctors.service.ts` end of file) return the full table. `role_delegations` list is capped at 100 with no pagination (`admin-roles.service.ts:44`), `information_sources` list capped at 100 (`admin-verification.service.ts:34`). Pagination everywhere else is clamped to a 100 maximum (`utils/paginate.ts:15-19`), which is correct.
- Each of the four hospital sub-endpoints calls `getPrimaryHospital`, which does 2 queries before the real one (`hospital.service.ts:62, 77, 82, 111`).
- Fix: add `.limit()` or pagination to the admin catalog lists; cache the primary hospital id or fold it into one query.

---

#### 3. Checks that came out clean (so nobody re-checks them)

- Money columns are all `numeric(12,2)` with `>= 0` CHECKs (`hospital_fees`, `blood_bank_services`, `ambulance_services`, `doctor_chambers`, `test_prices`); `NULL` represents unavailable and the public test price is hidden unless verified with a source and date (`public-test-price.ts:5-9`, BR-010/BR-012).
- Rating CHECK `BETWEEN 1 AND 5` exists (`reviews_rating_range_chk`); public ratings and review lists filter `status = 'APPROVED' AND deleted_at IS NULL` (`reviews.repository.ts:62-69, 138-143`, BR-035). Ratings are computed live from approved rows, so there is no stored aggregate to go out of sync.
- Facility-type integrity: composite FK `(facility_id, facility_type)` to `healthcare_facilities(id, facility_type)` plus type CHECKs on `hospital_*`, `blood_bank_services` and `test_prices` is correct and prevents a hospital fee on a clinic row.
- Soft delete: all public queries filter `deleted_at IS NULL` plus `publication_status = 'PUBLISHED'` (spot-checked facilities, doctors, ambulances, reviews, search, chambers, doctor-by-day filter, test prices via the facility). Partial unique indexes on slug (and BMDC for doctors) match the soft-delete rule.
- Multi-write consistency uses transactions in all the places the brief names: price update + history + audit (`price-history.service.ts` called inside `db.transaction`), moderation decision + entity update + audit (`moderation-decisions.service.ts:34, 106`), review create (advisory lock transaction), contribution create + staged revision (`contribution-submission.service.ts:20`), role and user governance (global advisory lock `14142`). Row locks (`FOR UPDATE`) are used on the entity being decided.
- Doctor, facility and chamber schedule time model: slots are `time` columns named `*_dhaka` with weekday enum; exceptions use `date`. No timezone conversion is needed for the weekday filter. `last_verified_at` and all audit times are `timestamptz` (UTC), and the staleness threshold is a fixed 90 days (`facilities.service.ts:14`).
- Pagination clamps: `getPaginationParams` bounds limit to 1..100 and page to >= 1 everywhere it is used; `findApprovedDoctorReviews` has a hard `limit(20)`; `search` takes `limit` from Zod.
- Delegations: expiry is honoured in reads (`activeDelegationFor`, `middleware/authorization.ts:70-87`), duplicates are blocked under the governance lock, and revocation is audited.
- No secrets in repo: `apps/api/.env` and `.dev.vars` are gitignored (`.gitignore:30,33`) and not tracked (`git ls-files` is empty for both).

#### 4. Tests that should exist (none exist today unless noted)

A real-Postgres suite (see DB-05), each as an integration test against a migrated database:
1. Migration apply: empty database -> apply 0000..0002 succeeds; `drizzle-kit check` clean; table count equals schema exports (replaces the hard-coded list in `tests/db-config.test.ts`).
2. Constraint tests: negative price/fee rejected on each money column; rating 0 and 6 rejected; slot `end <= start` rejected; exception override rule; `facility_type` CHECK rejects a hospital fee on a clinic facility; composite FK rejects a mismatched type; partial unique slug allows reuse after soft delete and rejects it while active; BMDC uniqueness with null values.
3. After DB-06/07/08 migrations: duplicate `(facility, test, method, unit)`, duplicate active review per author and target, duplicate slot and overlapping slot are rejected with 23505 / 23P01.
4. Concurrency: two parallel `createReview` for the same user and target yield exactly one row and one 409; two parallel `updateTestPriceWithHistory` with the same `expectedVersion` yield one success and one 409 with exactly one history row; two parallel moderation decisions on one contribution yield one success; admin PATCH with a stale `expectedVersion` (after DB-11) returns 409.
5. Atomicity: force a failure after the first write in price update (history insert), moderation decision (audit insert) and contribution approval; assert full rollback (no partial entity update).
6. Lifecycle: soft-deleted and `DRAFT`/`ARCHIVED` entities never appear in list, detail, search, chamber, review-target, test-price, home-count endpoints; unverified price returns `priceBdt = null`; non-approved reviews never counted.
7. Moderation read-back (DB-01): a `NEEDS_REVISION` decision's reason is visible to the submitter and not to other users.
8. Verification (DB-03): verifying a chamber, hospital fee and blood-bank service sets `last_verified_at`/`source_id`; verifying a doctor persists or rejects the supplied source.
9. Seed: running `db:seed` twice produces identical row counts; the seed refuses when `APP_ENV` is `production`, `staging` or unset, and when the host is not allowlisted; sample rows are identifiable.
10. Query-plan smoke (optional, with `EXPLAIN` on a seeded 10k-row dataset): public list, doctor-by-day, test price comparison sort, my-reviews and moderation queue use indexes.
11. Audit immutability (after DB-10): `UPDATE`/`DELETE` on `audit_events`, `moderation_decisions`, `test_price_history` fail for the application role.
12. Optional contract test: DB enum values equal `@arogdisha/contracts` Zod enums (can run without a database by iterating the Drizzle `pgEnum` exports against the Zod enum options).

#### 5. How DB behavior is currently tested (for reference)

- Unit tests build a real Drizzle instance over a `pg.Client` whose `query` is mocked with queued fixture rows (`tests/helpers/pg-fixture.ts`), then assert generated SQL text and mapped responses. 7 files use it: `admin-directory-regression`, `admin-files`, `admin-governance`, `auth-transport`, `directory-regression`, `phase09b-community`, `phase09b-moderation`. The remainder (`phase06/07/08/09`, `auth-rbac`, `health`, `utils`, `r2`, `infra`, `db-config`) mock services or test pure functions.
- Covered: SQL shape (e.g. scoped delegation filters), status mapping, error mapping, authorization. Not covered: anything the database itself enforces or does (see DB-05).

#### 6. Recommended order of work before API integration

1. Confirm DB-04 (environment isolation) and stand up a throwaway DB for DB-05; apply the three migrations there to prove they run.
2. Decide scope for DB-01, DB-02, DB-03 (these decide which Web and Admin screens can be wired to live data).
3. Land the cheap additive migrations that protect data before real writes begin: DB-06 (decision first), DB-07, DB-08, DB-12, DB-13. Each needs a duplicate-data pre-check because the database is empty today and cheap to change now, but not later.
4. Then DB-10, DB-11, DB-16 and the P3 list as capacity allows.

## Appendix E — Agentic configuration and source-compliance audit

#### 0. Host discoverability (what is and is not verifiable)

| Artifact | Antigravity (per `.agents/README.md:15`) | Codex (README:16) | Claude Code (README:17) | Verified in THIS session |
|---|---|---|---|---|
| `AGENTS.md` (root) | Yes | Yes | Only via `CLAUDE.md` `@AGENTS.md` import | YES - AGENTS.md text was injected into context via CLAUDE.md |
| `.agents/rules/*.md` (18 files, `trigger:` frontmatter) | Yes (trigger frontmatter) | No native mechanism | NOT native; only reachable because AGENTS.md says "must read" | NOT loaded automatically here - nothing from rules/ was in context |
| `.agents/skills/*/SKILL.md` (14) | Yes | No | NOT native (needs `.claude/skills/`) | CONFIRMED NOT discoverable: this session's skill list contains none of the 14 project skills (no `figma-to-arogdisha`, `api-contracts`, ...) |
| `.agents/agents/*.md` (7, `model: flash_lite`) | Yes (`invoke_subagent`) | No | NOT native (needs `.claude/agents/`); `model: flash_lite` is not a Claude Code model alias | CONFIRMED NOT in this session's agent-type list (only claude, Explore, Plan, general-purpose, ...) |
| `.agents/mcp_config.json` | Yes | No | No (Claude Code reads `.mcp.json`) | Not verifiable; no `.mcp.json` exists |
| `apps/*/AGENTS.md`, `packages/*/AGENTS.md` | n/a | Only if cwd is inside | Nested load on subdir entry | None exist (verified `find`). Only `.agents/skills/vercel-react-best-practices/AGENTS.md` (third-party) exists |

Directories `.claude/ .codex/ .cursor/ .github/ .agent/`: all ABSENT (verified `ls`). `.github/` existed until commit `4e703dd` (2026-12-18 "remove GitHub issue templates, pull request template, and CI workflow", 5 files deleted: ISSUE_TEMPLATE x3, `pull_request_template.md`, `workflows/ci.yml`). It is in the history of develop/main/current branch, i.e. the removal was deliberate and merged. No `*.yml` CI file exists anywhere outside `.agents/skills/*/agents/openai.y*ml`. So: **there is currently NO CI gate**, while docs still claim one (see section 2).

Consequence: for Claude Code the effective governance is AGENTS.md only; the 18 rules, 14 skills and 7 agents are discoverable only by an agent that chooses to read the linked files. This is documented honestly in `.agents/README.md:17` and rule 15:14, so it is not a contradiction, but it is a real effectiveness gap for Claude Code sessions.

Frontmatter validity (programmatic regex parse, PyYAML unavailable so keys only, not full YAML validation): all 18 rules have `trigger`+`description`; all 7 agents have `name`,`model`,`description`; all 14 skills have `name`,`description`. No file lacks frontmatter. Rules: 00, 01, 17 are `always_on`; 02-16 are `model_decision`. Agents carry no `tools:` field (Claude Code subagents would inherit all tools, defeating the "read-only" agents; read-only is only prose).

---

#### 1. Rules coverage matrix

Legend: ADEQUATE / PARTIAL / MISSING / STALE / CONFLICT.

| Area | Rule file(s) | Verdict | Notes |
|---|---|---|---|
| Backend architecture (Hono modules, controller/service/repository layering, Workers) | 01:39, 11:16, 17:21 | **MISSING/STALE** | `apps/api` is only described as "HTTP handlers, service orchestration, Worker config". No rule for the actual layering (`modules/<x>/{routes,controller,service,repository,validation}`), `catchAsyncWithDb`, `sendResponse` envelope, OpenAPI route registration. Detail lives only in `docs/backend/ARCHITECTURE.md` + `MODULE_MAP.md`, which no rule links. |
| Frontend (web) architecture | 01:37, 08, 09, 10 | PARTIAL/STALE | Says layout "chosen during Phase 04B PoCs" (01:50) - the layout now exists (`app/ components/ constants/ hooks/ lib/ mocks/ types/ validators/ actions/`) and is not codified. |
| Admin architecture | 01:38, 04:17 | PARTIAL | No admin-specific rule (route guard, role gating UI, table/drawer patterns). Rule 04:17 says Admin forms use English; actual admin UI/validators/`<html lang="bn">` are Bengali. |
| Database design + migrations (Drizzle/Neon/Hyperdrive) | none; 00:19 *prohibits* Drizzle/SQL migrations | **MISSING + CONFLICT** | No rule on schema conventions, drizzle-kit generate/check, migration review, seed fixtures, naming, soft-delete, audit tables. 00:19 and 06:24 forbid what now exists. Only `docs/backend/DATABASE_SCHEMA.md`, `ER_DIAGRAM.md`. |
| API development (routes, versioning, OpenAPI, pagination, envelope) | 06 | **STALE/CONFLICT** | 06:15 mandates `{ items,page,limit,total,hasMore }` and error `{ error:{ code, messageBn, messageEn, details? } }`. Actual: success `{ success, message, data, meta, timestamp }` (`apps/api/src/utils/apiResponse.ts:20-26`, `docs/backend/API_CONTRACTS.md:7-8`) with `meta{page,limit,total,totalPages,hasMore}`; error contract is `{ error:{ code, message, details? } }` (`packages/contracts/src/validators/error.validator.ts:3-12`) - no `messageBn/messageEn` anywhere in packages/ or apps/api (grep: 0 hits). 06:16 (`lastVerifiedAt`,`isStale`) is implemented (directory.validator.ts:77,106,142). |
| Authentication & authorization | 07 | PARTIAL | Principles fine (server-side RBAC, ownership). Does not name Better Auth, session/bearer/JWT transport, `optionalAuth/requireAuth/requireRole/requirePermission/assertResourceOwnership`, CSRF origin check (`credentials.ts` `requireCookieWriteOrigin`), Turnstile. Detail only in `docs/backend/AUTHENTICATION.md`, `AUTHORIZATION.md`. Admin UI has no route guard (no middleware; no session check in `apps/admin/app/layout.tsx`) - rule 07 only forbids "UI-only" checks. |
| Security / privacy | 07, 11, 13 | ADEQUATE (+STALE on complaints) | Complaint workflow (rules 06, 07:15, 13:17, 04; security-reviewer, security-audit, content-moderation, healthcare-data-verifier, AGENTS.md:80) is still mandated while owner removed the Complaints module (`docs/backend/ER_DIAGRAM.md:4`, `API_ROUTES.md:128`, `docs/backend/DEVELOPMENT_PROGRESS.md:27`, commit `601f1c5`). Yet `docs/backend/ARCHITECTURE.md:5,142,152,161,173` still lists complaints, and UI text references a complaints queue (see V-06). |
| Error handling | 11:13-18, 06:15 | PARTIAL/CONFLICT | UI side OK. Server error shape conflicts (above). No rule on `ApiError`, error-handler middleware, never-leak-SQL (07:20 states it). |
| Validation | 04 | PARTIAL | Zod rules fine. Says validators live in `validators/<domain>.validator.ts`; API uses `modules/<x>/<x>.validation.ts` + `validators/common.validator.ts`. 04:17 references `useActionForm` etc. from `@arogdisha/ui` (exists). |
| Testing | 14 | PARTIAL/STALE | 14:8,18 "Phase 04B setup". Requires UI interaction tests (14:14) but web/admin have zero tests (V-02). Requires Playwright E2E (14:15) - Playwright is not a dependency anywhere. No rule on API integration test conventions (`apps/api/tests/*` 18 files; `app.request()` pattern from `docs/backend/TESTING_STRATEGY.md`, 11 lines), no contract-parity test rule, no coverage target. |
| Code quality (size, strictness, lint) | 03, 09:12, 11:12 | ADEQUATE | 250-line guideline exists; 18 violations (V-08). |
| Naming | 02 | PARTIAL | Frontend-only: no backend suffixes (`*.routes.ts, *.controller.ts, *.service.ts, *.repository.ts, *.validation.ts, *.middleware.ts`) actually used by `apps/api`; `*Schema` rule violated in apps (V-15). |
| Dependency management | 17:28-31, AGENTS.md:99 | PARTIAL | No rule on declaring every imported package in the consuming manifest enforcement, unused-dep checks, `npm audit`/license/pinning, third-party skill vetting. Violations found (V-05, V-19). |
| Git workflow | 12, AGENTS.md section 8 | ADEQUATE (+tension) | AGENTS.md section 8/section 4 mandate branch+commit+push+PR autonomously; a task prompt that says "do not commit without permission" overrides by user instruction, but no rule states precedence. Add one line. CI references stale (section 2). |
| Documentation | AGENTS.md section 5, 12, ADR rule | PARTIAL | ADRs required for "significant technical and architectural choices" (AGENTS.md:101-102) but `docs/adr/` holds only `ADR-0001` (vinext). No ADR for Hono/Neon/Hyperdrive/Better Auth/R2 despite README:104-107. Phase numbering collision: root roadmap Phase 08/09/10 (backend arch / backend dev / integration) vs `docs/backend/DEVELOPMENT_PROGRESS.md` internal "Phase 08 Reviews", "Phase 09 Admin", "Phase 10 API Integration" - ambiguous for agents. |
| Performance | none (skill `web-perf`, `vercel-react-best-practices` only) | MISSING (acceptable) | No rule; skills are third-party generic, not Workers/ViNext-specific. API perf (query pagination caps, N+1, Hyperdrive) uncovered. Low priority: fold into backend rule + readiness skill. |
| Production readiness (deploy, env, CI, observability, migrations) | partly 11:14-16 | **MISSING** | No rule/skill for Cloudflare deploy readiness, secret provisioning (`wrangler.jsonc` `secrets.required`), env separation, CI, rollback. Hyperdrive id identical in default/staging/production (`wrangler.jsonc:13,35,57`) - nothing would catch it. |
| Design tokens/fonts | 05, 16 | **CONFLICT** | 05:20 `Baloo Da 2`; 16:13 `Hind Siliguri`. Docs also split: `DESIGN_SYSTEM.md:32` = Baloo Da 2; `DESIGN_ASSETS.md:37`, `ACCESSIBILITY_GUIDELINES.md:28`, `DESIGN_REPORT.md:18`, `design/README.md:14`, `DESIGN_QA_CHECKLIST.md:11`, `NFR-022` = Hind Siliguri. Implementation (`globals.css:34`) = Baloo Da 2. Rule 16 + 5 docs are wrong vs code. |
| Accessibility/responsive | 16 | ADEQUATE | Min 44px target enforced nowhere in `Button` sizes (V-09). |
| Healthcare/moderation | 13 | ADEQUATE (+complaints stale) | Code verified compliant on BR-030/BR-037 basics (no distanceKm/etaMinutes/iframe/zero prices found). |
| State/data fetching | 08 | PARTIAL | 08:15 "TanStack Query when approved" - neither TanStack Query nor React Hook Form (ROADMAP Phase 05 line says to integrate both) is installed. There is no decision on server-component fetch vs client fetch for the integration phase. `docs/backend/FRONTEND_API_MAPPING.md` has state/cache rules (loading/empty/error) that rule 08/09 do not link. |
| Monorepo boundaries | 10, 17 | ADEQUATE (+STALE wording) | 17:8,28,32,45 "Phase 04A/04B" wording; no server-only enforcement tooling exists (no eslint `no-restricted-imports`; `eslint.config.mjs` is `recommended` + react-hooks only) - the rule says "enforce using tooling". |

Conflicts/duplicates between rules (summary):
1. 05:20 (Baloo Da 2) vs 16:13 (Hind Siliguri) - hard conflict.
2. 06:15 (envelopes) vs implemented API/contracts - hard conflict.
3. 00:19, 06:24, 17:32, AGENTS.md:98 ("do not ... build backend schemas") vs existing `apps/api`, 31 Drizzle tables, 3 migrations.
4. 13/07/AGENTS.md complaint workflow vs removed Complaints module.
5. 04:17 (English Admin forms) vs actual Bengali admin.
6. `01-folder-structure.md` lists `packages/database|auth|typescript-config|eslint-config` candidates; actual packages are `api-client, contracts, design-tokens, mock-api, ui, utils` - `api-client` and its role (rule 06/17) are not mentioned in any rule.
7. Duplicate content: the token palette is repeated in rule 05, ui-ux agent, accessibility-audit skill, figma-to-arogdisha skill (4 places) - drift risk; the 250-line rule in 09, AGENTS.md section 6, reviewer, ui-ux, figma skill.
8. `reviewer.md:17` says rules "00 through 16" (rule 17 exists).
9. `ORCHESTRATION.md:12` / rule 15:14 hard-code Antigravity-only `invoke_subagent` + `flash_lite`; Claude Code uses the `Agent` tool.

---

#### 2. Stale / contradictory statements (file:line -> quote -> proposed replacement)

##### 2.1 Governance files (.agents, AGENTS.md)

| Location | Exact quote (trimmed) | Proposed replacement |
|---|---|---|
| `AGENTS.md:98` | "do not scaffold apps, install dependencies, or build backend schemas before their designated phase" | Keep principle but reword: "do not scaffold or implement workspaces/features outside the active owner-approved phase (`DEVELOPMENT_PROGRESS.md`, `docs/backend/DEVELOPMENT_PROGRESS.md`)". |
| `AGENTS.md:110` | "(Applies when application engineering begins in Phase 04+; detailed in `.agents/rules/`)" | "(Applies to all application code: `apps/web`, `apps/admin`, `apps/api`, `packages/*`.)" |
| `AGENTS.md:80` | "Implement/review contributions, staged edits, reviews & complaints" | Drop "& complaints" once owner confirms Complaints removal (or mark deferred). |
| `AGENTS.md` section 3 (skill table, lines ~69-83) | no backend/db/integration skills | add rows for new/extended skills (section 3 below). |
| `.agents/rules/00-overview.md:14` | "shared TypeScript/Zod contracts and mock APIs precede backend implementation (Phase 08-09)" | "Frontend-first / contract-first: `@arogdisha/contracts` is the single source of truth; the Hono API (`apps/api`) exists; Web/Admin still use local mocks until the owner-approved integration phase." |
| `00-overview.md:19` | "Introducing backend services, Drizzle/SQL migrations, or auth providers during documentation or frontend-only phases unless explicitly authorized." | "Backend/DB/auth changes require an owner-approved backend phase; follow rules 18-20 (new)." |
| `00-overview.md:25` | "verify `package.json` / DB schemas are absent before Phase 04B/08." | "Check `git diff` stays inside the authorized phase scope; run workspace checks." (the statement is false today). |
| `.agents/rules/01-folder-structure.md:3,8` | "Phase 04B scaffolding boundaries" / "(Architecture baseline for Phase 04B+; no workspace implementation is authorized in Phase 04A.)" | "Current monorepo layout and ownership." |
| `01:12,33,50` | "after Phase 04B approval", "during Phase 04B", "chooses ... during Phase 04B PoCs. ... Do not prescribe a universal src/, app/, components/..." | Replace with the actual layout: apps/web & apps/admin use `app/ components/ constants/ hooks/ lib/ mocks/ types/ validators/ actions/` with `@/*` alias; apps/api uses `src/{config,db,lib,middleware,modules,routes,types,utils,validators}`. |
| `01:14-31` layout block | lists `database/ auth/ typescript-config/ eslint-config/` as candidates, omits `api-client/ mock-api/` | List real packages: `api-client, contracts, design-tokens, mock-api, ui, utils`. |
| `01:45` | "`packages/database` and `packages/auth` are optional server-only candidates" | Keep, but state "currently implemented inside `apps/api` (`src/db`, `src/lib/auth`)". |
| `06-api-contracts.md:8,24` | "frontend-first, API-contract-first decoupling between UI clients, mock APIs, and future backend services." / "Implementing production backend database/auth endpoints before Phase 08-09 authorization." | "...between UI clients, `@arogdisha/api-client`, mock adapters and the Hono API." / delete line 24. |
| `06:15` | "pagination envelopes (`{ items, page, limit, total, hasMore }`) and error envelopes (`{ error: { code, messageBn, messageEn, details? } }`)" | "Success: `{ success:true, message, data, meta?, timestamp }`; paginated `meta:{page,limit,total,totalPages,hasMore}`; error: `{ error:{ code, message, details? } }` (`ApiErrorResponseSchema`)". Owner decision needed if Bn/En split is still wanted (then change contracts, not the rule). |
| `08-state-management.md:15` | "TanStack Query ... when approved in Phase 04B+" | State the decision (approved / not approved) and the integration data-fetching pattern; link `docs/backend/FRONTEND_API_MAPPING.md`. |
| `14-testing-qa.md:8,18` | "(Applies to docs validation now and automated test suites in Phase 04B+)" / "Define Turbo tasks ... with the Phase 04B setup" | "Turbo tasks `build/lint/typecheck/test` are defined in `turbo.json`; `typecheck` also runs `tsc -p tsconfig.json`." |
| `14:15` | "Require E2E/accessibility checks (Playwright) ... in Phase 05-10." | Playwright is not installed; mark "not yet adopted; requires owner approval of dependency". |
| `17-monorepo-boundaries.md:8,28,32,45` | "Phase 04B+; proposed tools ...", "when Phase 04B initializes the monorepo", "Do not add Turbo/npm configuration, install dependencies, or initialize workspaces during Phase 04A.", "Report absent Phase 04B workspaces as NOT_APPLICABLE" | Delete 32; reword others as present-tense; keep NOT_APPLICABLE for `apps/mobile`. |
| `05-design-system-tokens.md:12` | "(`globals.css` in Phase 04B+)" | "(`packages/design-tokens/src/globals.css`)". |
| `16-accessibility-responsive.md:13` | "Render Bengali in `Hind Siliguri`" | "Render Bengali in `Baloo Da 2` (see 05)". Fix the 5 docs listed in section 1 as well. |
| `04-validation-zod.md:17` | "...plain Bengali for public forms and English for Admin" | Resolve with owner; actual admin is Bengali (`apps/admin/validators/admin.validator.ts:7,16,21`). |
| `agents/reviewer.md:17` | "All `.agents/rules/` (`00` through `16`)." | "(`00` through `17`)". |
| `agents/architect.md:10,40,25` | "...Android deferred" / "Never scaffold future-phase apps" / "(browser, ... Cloudflare Workers, and deferred React Native/Expo)" | OK to keep; add Hono API + Postgres/Hyperdrive to runtime list; add `docs/backend/*` to its Required Context (line 17). |
| `agents/*.md` frontmatter `model: flash_lite` (all 7) | Antigravity-specific | Keep for Antigravity; document that Claude Code needs `.claude/agents/<name>.md` with `model: inherit\|sonnet\|...` and `tools:`; do not claim current files work there. |
| `.agents/README.md:19-27` | "### Workspace Instructions (Planned for Phase 04B) ... Add `apps/web/AGENTS.md`, `apps/admin/AGENTS.md`, and `apps/api/AGENTS.md` only when the corresponding workspace is created ... Revalidate it during Phase 04B" | The workspaces exist; decide: add short `apps/api/AGENTS.md` (the only workspace with materially different rules) and optionally web/admin; remove "Planned for Phase 04B". |
| `.agents/ORCHESTRATION.md:30` | "Authorized engineer after Phase 04B gate" | "Authorized engineer (owner-approved task)". |
| `.agents/ORCHESTRATION.md:12` | "Pass `Model: "flash_lite"` when invoking subagents via `invoke_subagent`" | Qualify "(Antigravity only)". |
| `.agents/skills/api-contracts/SKILL.md:9` | "in Phase 04B+" | drop phase qualifier; add: "contracts live in `packages/contracts/src/{types,validators,constants}`; run `npm test -w @arogdisha/contracts`". |
| `.agents/skills/api-contracts/SKILL.md:14` | "Author Zod schemas in `validators/<domain>.validator.ts`" | add path `packages/contracts/src/validators/` (real location). |
| `.agents/skills/security-audit/SKILL.md:21` | "(e.g., DB SQLi before Phase 08), mark it `NOT_APPLICABLE`" | Delete the fallback: DB/API now exist, SQLi/IDOR/authz checks are applicable to `apps/api`. |
| `.agents/skills/git-commit/references/examples.md:13` | "## Feature & Fix Commits (Phase 04B+)" | "## Feature & Fix Commits". |
| `agents/verifier.md:29` | "Mark nonexistent/deferred workspaces NOT_APPLICABLE" | fine; add exact repo commands: `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run db:check -w @arogdisha/api`. |

##### 2.2 Project docs

| Location | Quote | Replacement |
|---|---|---|
| `README.md:6` | "Phase 04B ... (`IN_REVIEW`). ViNext Web/Admin workspaces, shared UI/tokens/contracts/mock API, and basic CI are implemented; Figma page implementation has not started." | Web (37 `page.tsx`) and Admin (35 `page.tsx`) pages exist; `apps/api` exists; basic CI was removed in `4e703dd`; state "pre-integration audit". |
| `README.md:101` | "...Vitest, and GitHub Actions." | Remove "GitHub Actions" (workflow deleted) or re-add CI. |
| `README.md:111` | "Cloudflare deployment, backend, database, authentication, Android, and product-page implementation remain outside this phase." | Backend/DB/auth are implemented in `apps/api`; Cloudflare config files exist (`apps/*/cloudflare.config.ts`, `apps/api/wrangler.jsonc`). |
| `PROJECT_CONTEXT.md:45` | "Cloudflare deployment compatibility remains unverified." | Update after deployment check; cf configs committed in `8da260e`. |
| `PROJECT_CONTEXT.md:53` | "`packages/ui`, `packages/design-tokens`, `packages/contracts`, and `packages/mock-api`; no backend or database implementation." | Add `packages/api-client`, `packages/utils`; delete "no backend or database implementation". |
| `PROJECT_CONTEXT.md:64` | "ESLint, Prettier, Vitest, and GitHub Actions are configured for the foundation." | Remove GitHub Actions claim. |
| `PROJECT_CONTEXT.md:141,182` | "...before finalizing backend architecture (Phase 08)." / "Backend database and auth finalization (Phase 08)" | Backend architecture/implementation is done in repo; reconcile with `docs/backend/DEVELOPMENT_PROGRESS.md` (Phase 09C `IN_REVIEW`). |
| `PROJECT_CONTEXT.md:173` | "Phase 04B Web/Admin foundation is in review. Figma page implementation has not started." | Current status line. |
| `DEVELOPMENT_PROGRESS.md:15,28,29,32,33` | "Active Phase: Phase 04B ... `IN_REVIEW`"; Phase 05 `NOT_STARTED`; Phase 08 Backend System Architecture `NOT_STARTED`; Phase 09 Backend Development `NOT_STARTED` | Web (05) and Admin (07) pages exist; backend 08/09 exist (see `docs/backend/DEVELOPMENT_PROGRESS.md:12,25-30`). Update statuses + reconcile numbering. |
| `DEVELOPMENT_PROGRESS.md:58` | "...strict TypeScript, ESLint, Prettier, and GitHub Actions CI." | Historical; add note "CI removed in `4e703dd`". |
| `DEVELOPMENT_PROGRESS.md:60` | "no Figma page implementation, backend, database, or mobile workspace was started." | Historical record OK for Phase 04B, but make the "Current" section accurate. |
| `DEVELOPMENT_PROGRESS.md:114-115` | "Review and merge the Phase 04B foundation PR ... Begin Phase 05 Web pages" | Next steps: pre-integration audit then Phase 10 integration (owner approval). |
| `PROJECT_ROADMAP.md:79,86,101,132,147` | Phase 04 `IN_PROGRESS`; 05/07/08/09 `NOT_STARTED` | Same reconciliation. |
| `docs/README.md:5,28` | "Current Phase: Phase 04B ... Figma page implementation remains out of scope." / "05-architecture ... `NOT_STARTED`" | Update; `docs/backend/` is real architecture docs but is not listed in the docs index table (verify `docs/README.md` rows 20-32 - no `backend` row). |
| `docs/04-engineering/README.md:11,21` | "(implemented for Phase 04B)" / "Phase 04A completed; Phase 04B foundation in review" | Update. |
| `docs/04-engineering/MONOREPO_ARCHITECTURE.md:3,57,68` | "Phase 04B foundation implemented" / "`apps/api/AGENTS.md` ... when each workspace is created." / "Backend/API and server-only database/auth boundaries - Deferred - Define in Phase 08-09 before creating `apps/api`, database schemas, or production authentication." | Row 68 is false: `apps/api` + schemas + auth exist. Replace with the actual server-only boundary and verification status. Add `apps/api` and `api-client`,`utils` to the package table (lines 17-30 list mock-api etc. only). |
| `docs/adr/README.md:16` | "...Cloudflare deployment remains unverified." | Update after verification; add backend ADRs. |
| `CONTRIBUTING.md:5` | "Branch protection rules, GitHub Projects boards, and CI/CD checks are **not yet configured**" | Consistent with deletion, but lines 40,49 still say "Use the provided templates under `.github/ISSUE_TEMPLATE/`" / "Fill out `.github/pull_request_template.md`" - these files no longer exist. Remove or restore. |
| `docs/backend/ARCHITECTURE.md:5,142,152,161,173` | "restricted complaints", `complaints` table, etc. | Align with owner-removed Complaints (ER_DIAGRAM.md:4, API_ROUTES.md:128). |
| `SECURITY.md:55` | "detailed security architecture & threat model review must be completed in Phase 08-10" | OK; schedule it now (pre-integration). |
| Root vs backend phase numbering | root: "Phase 08 Backend System Architecture / 09 Backend Development / 10 Integration and QA"; `docs/backend/DEVELOPMENT_PROGRESS.md:25-30`: "Phase 08 Reviews..., Phase 09 Admin Moderation, Phase 10 Complete Web & Admin API Integration" | Rename backend tracker phases (e.g. `B-01..B-10`) or add a mapping table, to prevent agents mis-reading "Phase 08/09/10". |

---

#### 3. Skills gap analysis

Existing (14): project-specific = accessibility-audit, api-contracts, content-moderation, figma-to-arogdisha, healthcare-data-verification, security-audit, git-commit(adapted). Third-party = frontend-design, shadcn, vercel-react-best-practices, codebase-design, web-perf, caveman, caveman-review. All 14 `SKILL.md` have valid name/description frontmatter; none contains secrets. Third-party licences present for frontend-design (`LICENSE.txt`) and git-commit (`LICENSE`); README:45-53 attributes the others. I did not verify upstream licence files for shadcn/vercel/codebase-design/web-perf/caveman (only SKILL.md/README present in those folders).

| Needed capability | Existing coverage | Decision |
|---|---|---|
| Backend / API development (Hono module, route, controller/service/repo, OpenAPI, ApiError, catchAsyncWithDb) | none (api-contracts is contract-only; its Fallback says "Phase 04B+") | **NEW skill `backend-api-development`** (or `api-development`): module template from an existing module (e.g. `modules/doctors`), envelope/pagination helpers, validation placement, test with `app.request()`, auth middleware selection. Genuinely missing; `api-contracts` should not absorb it. |
| Database schema + migrations (Drizzle, Neon, Hyperdrive, seeds) | none | **NEW skill `database-migrations`**: schema file conventions under `src/db/schema`, `db:generate`/`db:check` flow, never edit generated SQL by hand without review, seed fixtures vs prod, nullable prices, append-only audit, rollback notes. |
| API contract verification (contracts <-> API <-> api-client <-> frontend types) | `api-contracts` (design + mock parity) | **EXTEND `api-contracts`** with a "Verify" step: contract tests, compare `apps/api` OpenAPI/route schemas with `ApiResponse` envelope, check `@arogdisha/api-client` method per route, detect app-local duplicate types (V-01). No new skill. |
| Integration readiness | none (docs/backend/FRONTEND_API_MAPPING.md is data, not procedure) | **NEW skill `integration-readiness`**: per-route mapping check against `FRONTEND_API_MAPPING.md`, mock-removal checklist, auth/session flow, CORS/env, error/loading/empty states, demo-auth removal. Needed for the upcoming phase; keep tiny. |
| Deployment readiness (Cloudflare Workers/ViNext, secrets, env separation, migrations order) | `web-perf` only partly | **NEW skill `deployment-readiness`** (can be merged with integration-readiness if owner prefers one "release-readiness" skill - recommended to limit surface). Include wrangler env diff (Hyperdrive id identical across envs, V-22), required secrets list, `vinext check`, `wrangler deploy --dry-run`. |
| Testing | rule 14 + verifier agent | **No new skill**: extend rule 14 (API test conventions) + verifier agent (exact commands). A "testing" skill would duplicate. |
| Code review | `reviewer` agent + `caveman-review` + `superpowers` (host plugin) | **No new skill**. Extend `reviewer` checklist with backend items. |
| Auth/security audit | `security-audit` | **EXTEND**: add Better Auth specifics (session cookie names, origin check, bearer/JWT transport, `requireRole/Permission/assertResourceOwnership`, last-admin guard, Turnstile, R2 upload validation) and delete NOT_APPLICABLE fallback (line 21). |
| Admin development | `figma-to-arogdisha` (UI), `content-moderation` | Optional: fold admin guard patterns into `integration-readiness`; no standalone skill. |
| Healthcare/moderation | exists | EXTEND content-moderation if complaints removed: delete D15/BR-036 steps 5 (line 18) or mark deferred. |

Net recommendation: create at most 3 new skills (`backend-api-development`, `database-migrations`, `release-readiness` [integration + deployment]) and extend `api-contracts` and `security-audit`.

---

#### 4. Agents gap analysis

Existing 7: architect (RO), ui-ux (scoped write), debugger (minimal fix), reviewer (RO), verifier (RO), security-reviewer (RO), healthcare-data-verifier (RO).

Requested roster -> coverage:

| Role | Covered by | Gap | Decision |
|---|---|---|---|
| Architecture | architect | needs `docs/backend/*` context + Hono/Neon runtime | extend |
| Backend | none (ui-ux is UI only; debugger is generic) | no backend implementer; checklists mention Cloudflare only in architect/security | **NEW `backend-engineer`** (scoped write: `apps/api/**`, `packages/contracts/**`) - only genuine new write-capable agent needed |
| Frontend | ui-ux | OK (web); | keep |
| Admin | ui-ux (covers "Admin Portal") | no admin-specific checks (guard, role UI, tables) | extend ui-ux checklist; no new agent |
| Database | none | schema/migration review | fold into `backend-engineer` + new read-only checklist inside `architect`/`reviewer`; a separate DB agent would be over-engineering for a 31-table single-owner project |
| API-contract review | architect + reviewer (partial) | no agent verifies envelope/contract parity | **NEW read-only `api-contract-reviewer`**, or add a section to `reviewer`. Recommend extending `reviewer` (avoid duplicates) unless owner wants parallel review |
| Security review | security-reviewer | missing Better Auth/Hyperdrive/R2/Turnstile specifics | extend |
| Code review | reviewer | `00 through 16` stale; backend items absent | extend |
| QA/testing | verifier (commands only) + debugger | no agent writes tests / designs QA matrix; web/admin have 0 tests | extend verifier with exact commands; optional `qa-engineer` (test-writing scope `**/tests/**`) - **justified now** because V-02 |
| UI/UX review | ui-ux (implementer), reviewer (a11y basics) | no read-only a11y/UX reviewer | `accessibility-audit` skill + reviewer suffice; no new agent |
| Documentation | none (AGENTS.md section 2 step 8 expects it) | docs drift is the #1 finding in section 2 | **NEW `docs-keeper`** (scoped write: `*.md`, `docs/**`, `DEVELOPMENT_PROGRESS.md`) or add explicit doc-sync checklist to `verifier`; lighter option preferred |

Host reality: none of the 7 agents is a Claude Code subagent today. If Claude Code is the primary host, mirrors under `.claude/agents/` (with `tools:` restricted for the read-only ones) would be needed; creating them duplicates content, so prefer generating them from `.agents/agents` or documenting that Claude Code runs the checklist sequentially (the rule-15 "Sequential Fallback"). I verified nothing about Claude Code's current agent file schema beyond what the host exposes here (agent types list); treat `.claude/agents/` guidance as unverified.

---

#### 5. Compliance violations register (Part 2)

Severity: P0 critical, P1 high, P2 medium, P3 low. No P0 found.

| ID | Rule | Sev | Evidence (file:line) | Required correction |
|---|---|---|---|---|
| V-01 | 06:22, 17:36-37, 03:15 (duplicate contracts) | **P1** | Only 2 files in web/admin import `@arogdisha/contracts`: `apps/web/validators/contribute.validator.ts:3`, `apps/admin/types/admin.type.ts:1`. Web defines 16 local domain type files (`apps/web/types/*.type.ts`: doctor, clinic, test, blood-bank, pharmacy, ambulance, hospital, review, account, search, home, ...), admin 272-line `apps/admin/types/admin.type.ts`. Exact-name duplicates of contract exports: `BloodBankServiceFeeItem` (web `blood-bank.type.ts:27`), `ContributionStatus` (`account.type.ts:3`, different union `"needs-revision"\|"pending"\|"approved"` vs contract), `HospitalVisitorStep` (`hospital.type.ts:27`), `PublishedReviewItem` (`review.type.ts:2`), `TestPriceComparisonRow` (`test.type.ts:26`). Semantic duplicates: `DoctorChamberSchedule`~`DoctorChamberSlot`, `DoctorDirectoryItem`~`DoctorSummary`, `ClinicTestPrice`~`TestPrice`, `AdminAuditLogRow`~`AdminAuditEventItem`, `ManagedUserRecord`~`AdminUserSummary`. | Keep UI view-models app-local but derive them from contract types via mappers; delete exact-name duplicates; import `ContributionStatus` etc. from `@arogdisha/contracts/types/*`. Do the mapping per `docs/backend/FRONTEND_API_MAPPING.md`. (Contract changes only if API shape cannot satisfy the UI.) |
| V-02 | 14:14, 14:19 | **P1** | `find apps/web apps/admin -name "*.test.ts*"` = 0 files; no `test` script in `apps/web/package.json`/`apps/admin/package.json`; root `vitest.config.ts` includes only `packages/**/*.test.ts`. 12 Zod schemas in `apps/web/validators/*`, `apps/admin/validators/admin.validator.ts`, plus 5 server actions (`apps/web/actions/*.ts`, `apps/admin/actions/admin.action.ts`) are untested. API (18 test files) and 5 packages are tested. | Add vitest (+jsdom/RTL only if owner approves deps) tests at least for validators/actions/mappers; add `test` scripts so `turbo run test` covers apps. |
| V-03 | 07:13,19; 17 (client-trusted auth) | **P1** | Client-only fake session: `apps/web/lib/demo-auth.ts:6-45` (`localStorage` key `arogdisha_demo_user`, hard-coded user), `apps/web/hooks/use-demo-auth.ts`, consumed by 7 components (`login-card-client.tsx:10,44`, `navbar-user-menu.tsx`, `navbar-mobile-drawer.tsx`, `public-navbar.tsx`, `account-shell.tsx`, `account-settings-client.tsx`, `account-profile-client.tsx`) alongside the real Better Auth client (`login-card-client.tsx:8,19,33,53`). Admin has no route guard: no middleware, `apps/admin/app/layout.tsx` has no session check; 35 admin pages render unguarded. | At integration: remove demo auth entirely, gate on `authClient.useSession()`; add server-verified admin guard + `forbidden` handling; never trust localStorage. Until then keep but ensure it is not shippable (flag/`NODE_ENV` guard). |
| V-04 | 13:21, AGENTS.md:7 (no fabrication), BR no-fabrication | **P1** | `apps/web/mocks/pharmacy.mock.ts:60-95`: named pharmacies with phone `+8801712004510`, `+8801715883321` and licence numbers `THA-000218`, `THA-000412`, `sourceLabel: "প্রতিষ্ঠানের প্রকাশিত তথ্য ও DGDA তালিকা"`, `sourceUrl: https://dgda.gov.bd/` - presented as sourced facts, not flagged demo (contrast doctor chambers `doctor.mock.ts:~76-77` which use `01XXX-XXXXXX (ডেমো)` and `(ডেমো)` fee). Hospital phone/email `01701248245` / `thakurgaon@hospi.dghs.gov.bd` (`hospital.mock.ts:~114-122`, `ambulance.mock.ts:35-38`, `admin.mock.ts:369`) have no provenance in `docs/` (grep 0 hits). Named doctors "ডা. চন্দন কুমার সেন" etc. (`doctor.mock.ts:48,84,120`) and facility names with Google Maps links appear to be real entities with unverified schedules. `01700000991` ambulance mock correctly labelled demo (`ambulance.mock.ts:78-81`). | Replace unsourced numbers/licences with clearly fictional placeholders or `null`/`তথ্য পাওয়া যায়নি`, or record provenance in `docs/01-discovery/DATA_SOURCE_CATALOG.md`. Owner must confirm whether named doctors/facilities are real. |
| V-05 | 17:14, 10:12-13 (declared deps) | **P2** | `apps/web` imports `cn` pkg in 6 files without declaring it: `components/shared/navbar-mobile-drawer.tsx:7`, `public-navbar.tsx:8`, `entity-image-gallery.tsx:5`, `brand-logo.tsx:3`, `account/account-shell.tsx:6`, `tests/test-price-intro.tsx:4` (works only through npm hoisting from `packages/ui`). `packages/ui` has 34 files using `from "cn"` while `card.tsx:2` uses `@arogdisha/ui/lib/utils` (a self-import via package name; `lib/utils.ts` exports a second `cn` built on `clsx`+`tailwind-merge`). | Standardize: use `@arogdisha/ui/lib/utils` everywhere (or declare/standardize on `cn`), add to apps/web if kept. |
| V-06 | 13:17, BR-036 vs removed scope | **P2** (owner decision) | UI mentions a complaints queue that backend lacks: `apps/admin/app/reviews/page.tsx:71`, `apps/admin/app/profile/page.tsx:23`, `apps/web/components/auth/login-card-client.tsx:78`, `apps/web/app/(main)/help/page.tsx:7`; API has no complaints route (`docs/backend/API_ROUTES.md:128`, ER_DIAGRAM:4). | Owner decides: remove UI copy, or reinstate backend. Then fix rules 04/06/07/13, 3 agents/skills, AGENTS.md:80. |
| V-07 | 06:15 (see section 1) | **P2** | Rule vs implementation mismatch of envelopes. | Update rule (section 2.1). |
| V-08 | 09:12 (<= ~250 lines) | **P2/P3** | 18 files > 250: `packages/ui/src/components/ui/sidebar.tsx` 723 (shadcn vendor), `packages/contracts/tests/contracts.test.ts` 432, `apps/admin/mocks/admin.mock.ts` 430, `apps/api/tests/auth-transport.test.ts` 424, `packages/api-client/src/admin.ts` 326, `apps/api/src/db/seed-fixtures.ts` 303, `packages/api-client/src/directory.ts` 298, `packages/design-tokens/src/globals.css` 282, `packages/contracts/src/validators/directory.validator.ts` 273, `apps/web/components/corrections/correction-form.tsx` 272, `apps/admin/types/admin.type.ts` 272, `packages/ui/src/components/ui/dropdown-menu.tsx` 271 (vendor), `apps/admin/components/hospitals/hospital-editor-client.tsx` 271, `apps/admin/app/page.tsx` 266, `apps/web/constants/pages.constant.ts` 258, `apps/api/src/modules/ambulances/ambulances.service.ts` 255, `apps/admin/components/contributors/contributors-management-client.tsx` 255, `apps/api/src/modules/admin/moderation/admin-moderation.routes.ts` 254. | Split non-vendor files > 300 (tests/mocks/api-client). Document vendor exceptions (sidebar, dropdown-menu) and 250-300 as "approximately". |
| V-09 | 16:15 (44x44 touch targets) | **P2** | `packages/ui/src/components/ui/button.tsx:25-35`: `xs h-7` (28px), `sm h-9` (36px), `icon-xs size-7`, `icon-sm size-9`. Usage: `size="sm"` 35 times, `size="icon-sm"` 4 times in apps (e.g. `apps/admin/components/shared/admin-navigation.tsx:86,113`, `apps/admin/app/page.tsx:247`, `apps/admin/app/audit-log/page.tsx:106`, `apps/admin/components/doctors/doctor-chamber-editor-card.tsx:38`). | On touch breakpoints use `min-h-11 min-w-11` for sm/icon-sm, or restrict sm/xs to desktop-only dense admin tables. |
| V-10 | 16:19 (form labels) | **P2** | `apps/admin/components/shared/admin-toolbar.tsx:53-58` `<Input ... placeholder={searchPlaceholder}>` has no `aria-label`/label (the search icon is `aria-hidden`). `Select` triggers there rely on placeholder only (lines ~69,88). | Add `aria-label` from a prop. |
| V-11 | 11:14-15, 17:38 (env ownership) | **P2** | `apps/web/lib/auth-client.ts:3`, `apps/admin/lib/auth-client.ts:3`: `process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8787"` - a production build with the var missing silently targets localhost; no `.env.example` in web/admin (find: only `apps/api/.env.example`); only documented in `docs/backend/ENVIRONMENT_VARIABLES.md:38`. | Fail fast when `NODE_ENV==="production"` and var missing; add `.env.example` per app; central typed `lib/env.ts` per app. |
| V-12 | 06:12 (mock parity) | **P2** | `apps/web/mocks/*.mock.ts` (17 files) and `apps/admin/mocks/admin.mock.ts` are never parsed with contract schemas; `@arogdisha/mock-api` is declared in both apps (`apps/web/package.json:20`, `apps/admin/package.json:20`) but imported by neither (grep 0 hits in apps) - only its own test uses it. | Either wire mocks through contract-validated adapters or drop the dependency; mocks are what integration will replace, so map them in `FRONTEND_API_MAPPING.md` first. |
| V-13 | 09:19 (no whole-page `"use client"`), 09:14 | **P2** | Client route pages: `apps/admin/app/reviews/page.tsx`(173 lines), `submissions/page.tsx`(94), `audit-log/page.tsx`(125), `profile/page.tsx`(160), `doctors/page.tsx`(223). Counts: web 47/147 tsx are `"use client"`, admin 27/61, ui 26/39. Heuristic scan (no hooks/handlers) found only 12 web files + 1 admin file with `"use client"` and no hooks; sampled ones (`doctor-directory-intro.tsx`, `doctor-filter-sidebar.tsx`) take callback props from a client parent, so they are legitimately client; `faq-section.tsx` (Accordion) likely avoidable. Most directory pages use the `*-client.tsx` container pattern (14 web, 7 admin), consistent with rule 09 for filter state. | Convert the 5 admin pages to server components + client leaf; low priority for web. |
| V-14 | 10:17,22 (named exports; no barrels) | **P3** | 32 `export default` in `apps/api/src` (`routes/index.ts:11`, `routes/v1/index.ts:43`, every `modules/*/*.routes.ts`, `modules/admin/routes.ts:32`, `index.ts:8`); barrel `index.ts` in `packages/contracts/src/index.ts` (216 lines), `api-client`, `utils`, `mock-api`, `apps/api/src/db/index.ts`, `db/schema/index.ts`. Contracts also expose granular exports (`package.json` exports `./types/*`, `./validators/*`), and web/admin import the root barrel (`contribute.validator.ts:3`). | Prefer named router exports; use granular contract exports in client bundles (tree-shaking), keep barrel only for server side. |
| V-15 | 02:12,17 (kebab-case; `*Schema`) | **P3** | camelCase filenames: `apps/api/src/middleware/{defaultHook,errorHandler.middleware,requestLogger.middleware,bodyLimit.middleware}.ts`, `apps/api/src/utils/{apiResponse,catchAsync,apiError}.ts` (7). Zod schemas named lowerCamel in apps: `accountProfileSchema`, `doctorContributeSchema`, `facilityContributeSchema`, `pharmacyContributeSchema`, `ambulanceContributeSchema`, `correctionRequestSchema`, `reviewSubmissionSchema`, `verificationDecisionSchema`, `reviewModerationSchema`, `doctorEditorSchema`, `facilityEditorSchema` (rule wants `PascalCase...Schema`; contracts follow the rule). | Rename or amend rule 02 to codify the backend naming. |
| V-16 | 03:12 | **P3** | `any`: 0 in app code. `eslint-disable no-explicit-any`: `apps/api/src/db/seed-fixtures.ts:26`, `seed-phase07-fixtures.ts:18`, `seed-phase08-fixtures.ts:16`. `@ts-ignore/@ts-expect-error`: 0. `as unknown as`: 1 (`apps/api/tests/r2.test.ts:63`). Non-null assertions: 110, all in `apps/api` (most `c.get("db")!` e.g. `reviews.controller.ts:26,38,52...`, `blood-banks.controller.ts:22,42,67`; plus `search.repository.ts:38`, `*.service.ts` `)!,`); 0 in web/admin/packages. | Type `c.get("db")` via `AppContext` Variables (non-optional after `catchAsyncWithDb`), remove `!`; replace seed `any`. |
| V-17 | 05:25 (no raw colors) | **P3** | Hex literals in ts/tsx: 0. rgb/hsl: 0. Arbitrary color classes: 0. Raw palette utilities: 8, all in `apps/admin/app/page.tsx` (`:56 bg-emerald-50 text-emerald-700`, `:71 bg-amber-50 text-amber-700`, +6). Inline style: 1 (`public-reviews-section.tsx:122` dynamic width, acceptable). Arbitrary px: 61 (layout widths like `[220px]`). Charts use CSS vars (`overview-analytics-charts.tsx:48-68`). | Replace the 8 palette classes with semantic tokens. |
| V-18 | 11:19-20 | **P3** | `apps/web/app/error.tsx:16`, `apps/admin/app/error.tsx:16`: `console.error("...", error)` prints raw error object to the browser console. API logging (`utils/logger.ts`) is structured JSON, `auth.ts:57` onError logs a fixed string (good). `console.*` otherwise only in scripts/seed. | Log `error.digest` only. |
| V-19 | 17:16, dependency hygiene | **P3** | Unreferenced primitives in `packages/ui`: `ui/command.tsx` (only consumer of dep `cmdk`), `navigation-menu.tsx`, `switch.tsx`, `radio-group.tsx`, `breadcrumb.tsx`, `common/form-date-picker.tsx` (247 lines). `@arogdisha/utils` declared in `apps/admin/package.json` but unused (web uses it only via 2 one-line re-export shims `lib/maps.ts:1`, `lib/format-bn.ts:1`). `@arogdisha/mock-api` unused (V-12). Others flagged by my script (`react-dom`, `react-server-dom-webpack`, `@vinext/cloudflare`, `@vitejs/plugin-rsc`, `tailwindcss`, `cf`) are tooling/peer deps resolved by config/framework (e.g. `cf/config` is imported by `apps/web/cloudflare.config.ts:1`), so NOT flagged as unused. | Remove unused primitives/deps after owner confirms. |
| V-20 | 12, 14:18 (CI) | **P2** | `.github/` deleted by `4e703dd` (2026-12-18) incl. `workflows/ci.yml`; no other CI exists; docs still claim it (README.md:101, PROJECT_CONTEXT.md:64, DEVELOPMENT_PROGRESS.md:58, CONTRIBUTING.md:40,49, ROADMAP:17,79). Rule 12:15 and AGENTS.md:192 require checking CI status. | Re-add CI (typecheck, lint, test, format:check, build) or fix docs + rule 12 to state "no CI". |
| V-21 | 11:16, production readiness | **P2** | `apps/api/wrangler.jsonc:13,35,57`: identical Hyperdrive id `43a3e43f...` for default, staging and production envs (same DB for all) ; default `vars.APP_ENV` is `development`; `CORS_ALLOWED_ORIGINS` in default includes only localhost (ok). Binding names fine; secrets are declared by name only (no values). | Confirm intentional; use distinct Hyperdrive/DB per env. |
| V-22 | 05:20 vs 16:13 | **P2** | Font rule conflict, see section 1. Code uses Baloo Da 2 (`globals.css:34-35`, 109, 183). | Fix rule 16 + 5 design docs. |
| V-23 | 04:17 | **P3** | Admin copy is Bengali (`admin.validator.ts:7,16,21`; `apps/admin/app/layout.tsx:18` `lang="bn"`). | Owner decision; amend rule or UI. |
| V-24 | AGENTS.md:101 ADRs | **P2** | `docs/adr/` has only ADR-0000 template and ADR-0001; no backend ADRs. | Add ADRs for Hono/Workers, Neon+Hyperdrive+Drizzle, Better Auth (session+bearer), R2, envelope decision. |
| V-25 | content | **P3** | Typo "যাচাইাধীন" in `doctor.mock.ts:62,98,134` and `ambulance.mock.ts` (should be "যাচাইধীন"). `packages/ui/src/components/ui/dialog.tsx:74` sr-only "Close" is English in a Bengali-first UI. | Fix strings. |
| V-26 | 17:22 | **P3** | No automated enforcement of boundaries: `eslint.config.mjs` = `eslint.recommended` + `typescript-eslint recommended` + react-hooks only (no `no-restricted-imports`, no import-cycle, no file-size rule). | Add `no-restricted-imports` (apps/api internals, drizzle, better-auth/server from web/admin) - requires owner approval for any plugin; built-in rule needs no new deps. |

Positive confirmations (verified by grep, 0 hits): app-to-app imports; `@arogdisha/api|web|admin` imported by packages or by the other apps; web/admin/packages importing `drizzle-orm|pg|hono|@neondatabase` (only `better-auth/react` client SDK in `packages/api-client/src/auth-client.ts:1`; `@cloudflare/vite-plugin` in vite configs); deep `@arogdisha/*/src/` imports; `dangerouslySetInnerHTML/innerHTML/eval`; `@ts-ignore`; `any` in non-seed code; `iframe`/embedded maps; `distanceKm/etaMinutes` in apps/packages (the API schema/ contracts have none); `<img>/<Image>` without `alt`; clickable `div/span` (onClick on non-interactive elements); `<html lang>` present (`bn`); skip link + `#main-content` (web `layout.tsx:21`, admin `admin-shell.tsx:23,32,74`); aria-live/status used in 15 files (all `form-*` common components + submission forms). `.gitignore` covers `dist/`, `.vinext/`, `.wrangler/`, `.cloudflare/`, `.dev.vars`, `.env`, `.env.*` (`!.env.example`), `.turbo/`; `apps/api/.env` exists on disk but is untracked/ignored (`git check-ignore` confirmed); tracked env files are only `apps/api/.env.example` and `.dev.vars.example` (placeholder local `postgres:postgres@127.0.0.1` URLs). Secret-pattern scan (AWS/Stripe/GitHub/Slack/private-key/JWT/Google OAuth id/ DB URL with password) over tracked files: only placeholder local DB URLs in `apps/api/.env.example:5`, `.dev.vars.example:8`, `apps/api/tests/db-config.test.ts:10,19,27,29` - no real secrets found. (Pattern scan is not exhaustive for entropy-only tokens.)

Not verified: runtime a11y (contrast, 200% zoom, focus trap) - no browser run; actual correctness of API authorization (not part of this audit); whether mock facility/doctor entities are real people/places (owner knowledge needed).

---

#### 6. Prioritized minimal change list (no edits made - recommendations)

##### Tier A - truth-in-docs (cheap, unblocks agent correctness before integration)
1. `.agents/rules/00-overview.md`, `01-folder-structure.md`, `06-api-contracts.md`, `14-testing-qa.md`, `17-monorepo-boundaries.md`, `05`, `08`: remove Phase 04A/04B/08-09 language (section 2.1), update layout/packages, replace envelope text (06:15), delete 06:24.
2. `.agents/rules/16-accessibility-responsive.md:13`: Hind Siliguri -> Baloo Da 2; also `docs/03-design/{DESIGN_ASSETS:37,ACCESSIBILITY_GUIDELINES:28,DESIGN_REPORT:18,README:14,DESIGN_QA_CHECKLIST:11}` and NFR-022.
3. `AGENTS.md:98,110` (+ skill table row for new skills, +1 line "explicit task instructions not to commit override section 8 autonomy").
4. `README.md:6,101,111`, `PROJECT_CONTEXT.md:45,53,64,141,173,182`, `DEVELOPMENT_PROGRESS.md:15,28-36,58,114-115`, `PROJECT_ROADMAP.md` statuses, `docs/README.md:5,28` (+ add `docs/backend/` row), `docs/04-engineering/{README.md:11,21; MONOREPO_ARCHITECTURE.md:3,57,68}`, `docs/adr/README.md:16`, `CONTRIBUTING.md:40,49`: reconcile with `docs/backend/DEVELOPMENT_PROGRESS.md`; add phase-number mapping.
5. `.agents/README.md:19-27`, `ORCHESTRATION.md:12,30`, `agents/reviewer.md:17`, `skills/api-contracts/SKILL.md:9,14`, `skills/security-audit/SKILL.md:21`, `skills/git-commit/references/examples.md:13`.
6. Complaints decision (owner): then edit rules 04/06/07/13, `content-moderation` skill, security-reviewer/healthcare-data-verifier agents, `docs/backend/ARCHITECTURE.md`, AGENTS.md:80.

##### Tier B - new/extended rules (only these are genuinely necessary)
7. NEW `.agents/rules/18-backend-architecture.md` (`always_on` for `apps/api/**`): module layout (`modules/<x>/{routes,controller,service,repository,validation}`), `catchAsyncWithDb`, `sendResponse` envelope, OpenAPI via `@hono/zod-openapi`, `ApiError`, no raw SQL errors, public-vs-admin route separation, 250-line guideline, named exports exception for Hono routers, backend file naming. Link `docs/backend/ARCHITECTURE.md`, `MODULE_MAP.md`.
8. NEW `.agents/rules/19-database-migrations.md`: schema in `src/db/schema`, `db:generate`->review SQL->`db:check`, never edit applied migrations, seed isolation, nullable prices, append-only audit, soft delete, env-specific Hyperdrive/DB. Link `DATABASE_SCHEMA.md`, `ER_DIAGRAM.md`.
9. NEW (or extend 07) `.agents/rules/20-auth-authz-implementation.md` OR extend 07 with a "Better Auth implementation" section: session cookie/bearer/JWT, origin check, `requireAuth/Role/Permission/assertResourceOwnership`, last-admin guard, Turnstile, admin UI guard requirement. Extending 07 is preferred over a new file (avoid duplicates).
10. EXTEND 14 with API test conventions (`app.request()`, fixtures, authz matrix) and "apps must have `test` script"; EXTEND 11 with per-app `.env.example` + fail-fast on missing public env; EXTEND 02 with backend suffixes (and decide on `*Schema` casing); EXTEND 08/09 with "data fetching pattern for integration" -> `docs/backend/FRONTEND_API_MAPPING.md`.
11. Optional: `apps/api/AGENTS.md` (<= 40 lines: how to run `dev/test/db:check/cf-typegen`, rules 18-19, secrets policy). Web/admin scoped AGENTS.md are not justified (global rules suffice).

##### Tier C - skills/agents (keep tiny)
12. NEW skills: `backend-api-development`, `database-migrations`, `release-readiness` (integration + deployment checklists incl. wrangler env diff, demo-auth removal, mock removal order). EXTEND `api-contracts` (verify step), `security-audit` (Better Auth specifics).
13. NEW agent `backend-engineer` (scoped write `apps/api/**`, `packages/contracts/**`); optional `qa-engineer` (tests only) and `docs-keeper`; EXTEND `reviewer`/`security-reviewer`/`architect`/`verifier` (exact repo commands). Add a Claude Code adapter note (or generate `.claude/agents/*.md` with `tools:` restrictions) - unverified against current Claude Code schema, test via `/agents` in a real session.

##### Tier D - source (belongs to the main audit's fix phase, not config)
14. V-01 (contracts mapping), V-02 (app tests), V-03 (demo auth/admin guard), V-04 (mock provenance), V-05 (`cn` dependency), V-10 (admin search label), V-11 (API URL fail-fast), V-20/V-21 (CI + Hyperdrive ids), V-09 (touch targets).

## Appendix F — Independent review of this phase's code changes


Branch `chore/pre-integration-audit`, uncommitted tree. Scope: apps/api admin directory additions, doctors/users/auth.config edits, contracts/api-client additions, small web/admin edits.

Evidence run: `npx vitest run` on the 8 new/changed API test files -> 8 files, 68 tests passed. `npx eslint` on src/modules/admin, doctors, users, utils/like.ts, lib/auth -> clean. No repo file edited.

#### Counts
P0: 0   P1: 0   P2: 3   P3: 10

#### P2

##### P2-1 Mutation responses still return raw DB rows typed `z.unknown()` (contract/runtime mismatch, internal-field leak)
- `apps/api/src/modules/admin/directory/admin-facilities.service.ts:65,152` (create/update return `.returning()` row), `admin-doctors.service.ts:37,99,171`, `admin-chambers.service.ts:84` (POST /chambers returns the bare `doctor_chambers` row).
- Routes document `z.unknown()`: `admin-facilities.routes.ts:70,89`, `admin-doctors.routes.ts:68,88`, `admin-chambers.routes.ts` (201 of createChamberRoute).
- Scenario: `PATCH /admin/facilities/{id}` returns `deletedAt`, `deletedBy`, `isSample`, `locationId`; `PATCH /admin/doctors/{id}` returns `deletedBy`/`deletedAt`. `POST /admin/chambers` returns a row with no `slots/upazilaSlug/facilityName` while `PATCH /admin/chambers/{id}` returns `AdminChamberItem`, so the same resource has two shapes, and the new typed GET detail schemas do not describe what create/update emit. Violates rule 18 (whitelist mappers, no spreading rows). Admin-only audience limits severity.
- Minimal fix: inside the tx call `getAdminFacility/getAdminDoctor/getAdminChamber` (already exist) and return those DTOs; replace `z.unknown()` with `AdminFacilityDetailSchema/AdminDoctorDetailSchema/AdminChamberItemSchema`; add `expectNoInternalFields` to the mutation tests.

##### P2-2 Material edits keep the old verification stamp (BR-003/BR-004 provenance)
- `admin-ambulances.service.ts` update (`.set({... publishedFareBdt, phonePrimary, coverageArea ...})`, ~L177-197) never touches `verificationStatus`/`lastVerifiedAt`; `admin-chambers-update.service.ts` (~L98-111) keeps `lastVerifiedAt` after fee/slots/phone edits.
- Scenario: a VERIFIED ambulance gets a new fare via PATCH and is still shown VERIFIED with the old verification date; a chamber's fee/schedule changes but "last verified" stays. The price path resets to PENDING (`admin-tests.service.ts:127`), so behaviour is inconsistent and can present unverified values as verified.
- Minimal fix: when a material field changes, set `verificationStatus: "NEEDS_REVERIFICATION"` (ambulance/facility) and `lastVerifiedAt: null` (chamber), or document the policy in docs/backend and assert it in tests.

##### P2-3 New tests cannot detect real SQL/concurrency defects (over-mocking)
- `apps/api/tests/helpers/pg-fixture.ts` hands out canned rows positionally; assertions are SQL substring/order checks (e.g. `'"doctors"."deleted_at" is null'`, `update "doctor_chambers" set "is_primary"`).
- Not provable by any test: primary demotion correctness against real rows, atomic slot replace, `FOR UPDATE` serialization, the `exists(...)` doctor-not-deleted subquery, LIKE `\` escape actually matching literally in PG, check-constraint -> 400 mapping. Several asserts are weak (`arrayContaining([false])` for deactivate; like.test.ts only tests the helper).
- Fix: add at least one DB-backed integration test (docker PG or pglite) for chamber create/update (primary + slots + soft-deleted doctor) and an `ilike` literal-`%` search.

#### P3
1. Chamber invariants: `isActive:false` via PATCH leaves `isPrimary=true` (only DELETE clears it) and `isPrimary:true` with `isActive:false` demotes the doctor's real primary in favour of an inactive chamber (`admin-chambers-update.service.ts:~98-117`, `admin-chambers.service.ts:88`). Fix: refine/enforce `isActive=false => isPrimary=false`; promote only active chambers.
2. `deactivateAdminChamber` (`admin-chambers-update.service.ts:~129`) is not idempotent-aware: re-DELETE on an inactive chamber returns 200 and writes another audit row; it also does not take the doctor row lock used by create/update (safe due to row locks, but inconsistent).
3. `resolveFacilityLocation` (pre-existing helper, now reused by ambulance + chamber updates) inserts a fresh `locations` row on each address/upazila edit and never removes the old one -> orphan rows.
4. No optimistic concurrency: DTOs expose `version` (chamber, doctor, facility) but PATCH schemas have no `expectedVersion`; ambulance DTO has no version. Concurrent admin edits silently last-write-wins (chamber update only serializes, does not detect).
5. PATCH `/ambulances/{id}` can set `publicationStatus: "ARCHIVED"` without `deletedAt/deletedBy` (`admin-ambulances.service.ts` update `.set`), leaving an "archived" row in active admin lists and bypassing the DELETE audit (`AMBULANCE_ARCHIVED`). Same pattern pre-exists for facilities/doctors. Fix: exclude ARCHIVED from update schemas or route to archive.
6. `isGoogleMapsUrl` (`packages/contracts/src/validators/common.validator.ts:78`) uses `URL.parse`, which is missing in browsers older than Chrome 126/Safari 18/Firefox 126; the contracts package is shipped to web/admin, so validation would throw TypeError. Use `try { new URL(v) } catch`. Also `maps.google.com` is accepted with any path (e.g. `/url?q=` redirector); require `/maps` or a `q`/`daddr` query. Legacy/other entry points still accept any http(s): `directory.validator.ts:22`, `facility.validator.ts:34`, `doctor.validator.ts:41`, and `googleMapsUrl` in contribution payloads (`contributions.validation.ts:42`) is free-form (moderator-reviewed).
7. `PATCH /users/me` (`users.controller.ts` patchMe) returns `MeUserDto` without `delegations` while `GET /users/me` includes it; a client that replaces its cached user from the PATCH response drops delegations. (Checked: the MODERATOR-needs-scope rule is enforced at delegation creation by `AdminRoleDelegationInputSchema`, so the GET /me query not repeating it is not a defect.)
8. `cors.middleware.ts isOriginAllowed` remains a denylist (`!== production && !== staging`) while `isDeployedAuth` is now an allowlist. Mitigated because `RuntimeEnvSchema` rejects unknown `APP_ENV`; unset `APP_ENV` is local in both. Align for clarity.
9. Layering (rule 18): new routers contain inline handlers and services issue queries directly (no controller/repository split). Matches existing admin modules, so consistency not regression.
10. Size/tidiness: `tests/admin-completion-chambers.test.ts` 311 lines (>250 guideline, tests only); `packages/contracts/src/index.ts` 258 (barrel). All new src files <=246 lines. `GET /users/me` now opens a DB connection plus one query per call (acceptable; note for perf). Deep `page` values are unbounded (offset scan) and `ILIKE '%q%'` is unindexed (fine at current scale).

#### Verified OK (no defect found)
- Authorization: every new route has `requirePermission` (`doctor:manage` for doctors/chambers/specialties, `directory:manage` for facilities/ambulances, `test_price:manage` for tests). ROLE_PERMISSIONS gives VERIFIER none of doctor/directory:manage -> 403 (tested USER+VERIFIER on each); anonymous -> 401; suspended handled by `requirePermission`. `updateAdminMedicalTest` applies `assertDirectoryScope` (unscoped VERIFIER delegation, same as catalog create) before the existence check, so no 403/404 oracle. GET `/tests/{id}` is read-only global catalog data.
- IDOR/soft-delete: doctor detail, facility detail, ambulance read/update/archive, chamber read/update/deactivate all filter `deleted_at is null` (chambers via parent doctor join/exists). Chamber update locks doctor then chamber (same order as create) so primary demotion and slot replace are serialized and atomic in one tx with `CHAMBER_UPDATED` audit; all new mutations write the audit event in-tx.
- Validation: `.strict()` on update/read schemas, UUID params, slot regex plus end>start refine (midnight-crossing rejected by design), overlap logic correct for padding (`09:00`->`09:00:00`), back-to-back allowed, inactive slots skipped, duplicate slots rejected. Zod-4 `.partial()` default leakage handled by re-extending `isPrimary/isActive/slots/publicationStatus` as optional.
- LIKE: `escapeLikePattern` escapes `\ % _`; values are bound parameters (no SQL injection); Postgres default escape is backslash.
- New GET/list DTO mappers whitelist fields; no `deletedBy/isSample/locationId` in them. Route paths do not collide (`/tests/{id}` vs `/tests`, `/specialties/{id}`); operationIds are unique across `src`.
- Additive: only list endpoints changed shape (now typed + filters); query params `page/limit/facilityType` remain compatible. api-client `search->q`, `weekday->day` renames match the API validators (`doctors.validation.ts`), and no web/admin callers use the old names.
- Public: `listPublishedDoctorChambers` returns 404 for DRAFT/ARCHIVED/soft-deleted doctors with no distinguishing message (no oracle). `isDeployedAuth` allowlist fails closed for unexpected values.
- Web/admin edits: demo-session fallback only when `NODE_ENV !== "production"`; empty API base fails visibly instead of hitting localhost; aria-labels added; no leftover references to removed `experienceTopics`/`/complaints` in apps/packages.
- Not audited (outside the diff): other public child-collection endpoints for the same published-parent guard (facility doctors/prices, blood-bank services).

#### Process note
I accidentally created an empty a temporary scratch file outside the repository (0 bytes, mtime 16:51:37) via a stray heredoc; if a file by that name already existed in the scratchpad it was truncated. No repository file was touched.

