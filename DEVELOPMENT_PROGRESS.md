# Development Progress — Arogdisha (আরোগদিশা)

## Status Legend

- `NOT_STARTED` — Work has not begun.
- `IN_PROGRESS` — Work is actively underway.
- `BLOCKED` — Progress is halted by an unresolved dependency or decision.
- `IN_REVIEW` — Deliverables are complete locally and awaiting owner review.
- `COMPLETED` — Deliverables are verified and approved.

---

## Backend & Contract Completion — Phase 02

The Phase 02 backend and contracts were consolidated into `develop`. Migration 0010 removes production fixture flags after archiving legacy flagged rows. API integration readiness is `READY` for the approved backend scope. Production deployment readiness is `NOT_READY`. See the [completion report](docs/audits/PHASE_02_BACKEND_CONTRACT_COMPLETION.md) for verification and the separate production gates.

The pre-integration hardening pass adds edge controls, bounded caching and the native handoff backend. Live browser integration, native end-to-end login and production deployment still depend on the environment gates in the [hardening checkpoint](docs/audits/PHASE_02_BACKEND_CONTRACT_COMPLETION.md#pre-integration-hardening-checkpoint).

The backend pre-integration completion pass is on `fix/backend-pre-integration-completion` and remains uncommitted pending owner review. It expands public KV coverage, separates Admin rate-limit buckets, adds controlled media retrieval, and replaces the GitGuardian-flagged synthetic mobile-auth fixture. Disposable PostgreSQL verified migrations `0000`–`0010`, and those migrations were then applied to the confirmed development Neon database. Frontend integration, staging, mobile end-to-end and production remain `NOT_READY`. See the [completion checkpoint](docs/audits/PHASE_02_BACKEND_CONTRACT_COMPLETION.md#backend-pre-integration-completion-checkpoint).

The final backend refinement pass is on `fix/final-backend-refinement` at `d8ccc74`. It replaces non-atomic KV generation increments with unique invalidation tokens, tightens mutation-to-cache mapping, applies the authentication limiter to every Better Auth route, requires a real cookie credential before Turnstile, sets `search_path=public` for Drizzle connections, rate-limits mobile authentication before the app-link check, and removes unused Web pass-through re-exports. Local backend implementation is complete and local frontend API integration is `READY`. Staging, mobile end-to-end and production remain `NOT_READY`. See the [freeze checkpoint](docs/audits/PHASE_02_BACKEND_CONTRACT_COMPLETION.md#backend-completion-and-freeze-checkpoint).

## Web API Integration — Phase 03

- **Local implementation** `WEB_LOCAL_READY` for supported Web APIs, on `feature/web-api-integration` based on `c1deee6`.
- **Refinement** Public sections consume shared DTOs directly. The native ViNext Data Cache covers stable upazila reference data. Route-specific skeletons and focused layout checks preserve the existing Bengali Web presentation.
- **Visual restoration** Compared the Web UI with `c1deee6` in Chromium at 390, 768 and 1440 px. Restored the original directory search and sidebar structure, test catalog and comparison, account status tabs, and shared form controls. Backend-driven filters and pagination, live local data, and Server Actions remain connected.
- **Evidence** Web lint, typecheck, production build and 13 tests passed. The [Phase 03 integration report](./docs/audits/PHASE_03_WEB_API_INTEGRATION.md#web-visual-restoration-against-c1deee6) records responsive Chromium checks, protected form verification and the prototype controls without matching API support.
- **Deployment gate** Staging and production require an approved same-origin or otherwise secure Web session transport, live Google OAuth, and configured Turnstile verification.

---

## Phase 04 Admin API integration (2026-12-22)

- **Status** `ADMIN_INTEGRATION_PARTIALLY_COMPLETE` on `develop` against the original Admin baseline `b4ec268`.
- The protected Admin routes now use the shared API client, live directory records and moderation queues, and Better Auth session checks. The implementation preserves the existing route URLs and reuses the original Admin shell and components.
- An isolated PostgreSQL suite and the running API, Admin and Web apps verified core directory, price, moderation, audit and authorization workflows. Live Google consent, staging session transport and the outstanding UI/data cases are tracked in the [Phase 04 integration report](./docs/audits/PHASE_04_ADMIN_API_INTEGRATION.md).

## Product review and completion pass (2026-12-25)

- **Status** `IN_REVIEW` on `develop`. It follows the owner's request to review and improve Web, Admin and API. Findings are in [PROJECT_AUDIT_BN.md](./docs/audits/PROJECT_AUDIT_BN.md).
- **Web** has original illustrations, a step-by-step hospital guide, a page for each hospital, hospital test prices, readable Bengali chamber times and Bengali validation messages.
- **Admin** has an emergency number screen, a weekly schedule picker, chamber links to clinics and hospitals, before and after values in submission review, a checklist for each record type, and a list of recent changes.
- **Data** The seed holds a sourced Thakurgaon directory: 5 hospitals, 20 clinics, 4 blood banks, 5 pharmacies, 15 doctors, 16 emergency contacts and 5 ambulances. Most rows still need a phone call or a visit before they can be marked verified.
- **Evidence** Lint, typecheck, format check and all test suites passed. The API suite ran 210 tests, including the real PostgreSQL ones. Web, Admin and API built. Add, edit, verify, publish, submit and approve flows were run in a browser against an isolated local database.
- **Second pass** Web gained `/nearby` (straight-line distance on the device, see [ADR-0003](./docs/adr/ADR-0003-on-device-distance.md)), `/broker-warning`, `/saved`, sharing, today's doctors, a government reference rate for medical tests, `robots.txt`, a sitemap and an installable manifest. `/faq`, `/how-it-works` and `/transparency` were merged into `/help` and `/about`. Web and Admin share one style for empty, error and not-found screens. Admin has a new overview, and `recharts` was removed.
- **Development database** On 2026-12-25 the owner approved migrations 0011 and 0012, the removal of old sample records, and the new seed on the shared development database. It now holds 5 hospitals, 28 clinics, 4 blood banks, 5 pharmacies, 47 doctors with 54 chambers and 64 medical tests. User accounts were kept.
- **Third pass** Web gained `/map` with routes and turn-by-turn directions ([ADR-0004](./docs/adr/ADR-0004-in-app-map-and-routing.md)), card sliders on the home page, and links, searches and pagination that open without a reload. Changed chamber times can go public after two local people confirm them ([ADR-0005](./docs/adr/ADR-0005-community-confirmed-times.md), migration 0013). Someone standing at a place can propose its map point with one tap.
- **Open** Doctor and clinic records come from published directories and nobody has phoned them yet. No private clinic in Thakurgaon publishes a test price list online, so clinic prices must be collected on site. The sitemap stays empty until `NEXT_PUBLIC_WEB_URL` is an HTTPS address. Only 12 places have a map point. Everything except chamber times still waits for a moderator.

## Community services pass (2026-12-30)

- **Status** `IN_REVIEW` on `develop`.
- **Web** gained `/community`, `/blood-donors`, `/assistant`, a notification bell, account-based saved places, new home sections and a new hero picture. Forms show Bengali messages next to each field.
- **Admin** gained `/community` for posts and comments, plain-language roles, and the same form validation. Fields that the database allows to be empty are no longer required.
- **API** gained the routes in [API_ROUTES.md](./docs/backend/API_ROUTES.md#community-services-2026-12-30) and migration 0014. Migrations 0013 and 0014 were applied to the shared Neon database on 2026-12-30.
- **Roles** An admin can make someone a trusted contributor. Their chamber times need one confirmation instead of two.
- **Open** A doctor has not reviewed the AI answers or the emergency word list. Correcting only the address of a place still removes its map point.

### Follow-up on the owner's review (2026-12-30, local, not deployed)

- **Blood donation** has its own pages: `/blood-donation` (donor cards with the Google profile photo, filters, one tap to call without a login) and `/blood-donation/join`. `/blood-donors` redirects.
- **Community** keeps the page banner and site container, with a feed, post window, inline comments, own posts and open blood requests beside it.
- **Map** fills the container and the place list or trip panel lies on it.
- **Home** shows three doctor or clinic cards in a row with hours, fee and phone. A newcomer gets a short guided tour ([ADR-0008](./docs/adr/ADR-0008-guided-tour-package.md)), which the help menu can start again. It replaces the first-visit card and `/start`. The community section was removed from the home page.
- **AI search** is the one question box of the home page. It answers with listed doctors, tests, clinics, pharmacies, ambulances and donors, and understands tests, blood, ambulances, pharmacies, clinics and doctor names as well as health problems ([ADR-0007](./docs/adr/ADR-0007-ai-doctor-finder.md)).
- **Wording** uses the English words people say, in Bengali letters: লাইক, কমেন্ট, টেস্ট, ম্যাপ, সার্চ, লগইন, সেভ, এডিট, লোকেশন. Bengali words printed on hospital signs stay beside them.
- **Search** finds Bangla names typed in Latin letters or with another spelling ("iris rahman", "harer daktar", "ফার্মেসি" for "ফার্মেসী"). The key is built from consonants in `packages/utils` and in SQL, without a new column or extension.
- **Short lists** (hospital departments, map places, help topics) narrow while a word is still being typed in Bangla or Latin letters, and know everyday words such as "emergency", "vaccine" and "tb".
- **Verification** At the owner's request, a record that waits for its check shows no label. Checked records keep the "যাচাই করা" mark, and detail pages still ask the visitor to phone before going.
- **Profile photo** The visitor's own Google photo shows in the menu, on the account page and where they write. A donor can hide the photo (migration 0015).
- **Donor card** `/blood-donation/card` makes a 1080×1350 picture for a Facebook post in 22 designs and eight colours, each design with its own title. It shows the blood group and, if wanted, name, photo, number of donations and last date. The form comes first, the colours and designs below it. All lettering uses the site font. The samples show three computer-made people; a finished card never carries a face that is not the donor's own. The background of a photo is removed by the API and nothing is stored ([ADR-0009](./docs/adr/ADR-0009-donor-card-photo-cutout.md)). The photo is moved and zoomed with `react-easy-crop` (MIT, approved by the owner). The home page shows five sample cards as a hand of cards on layered waves.
- **Guided tour** has seven steps on a computer and five on a phone. The X or the last step ends it for good; one flag in `localStorage` keeps that ([ADR-0008](./docs/adr/ADR-0008-guided-tour-package.md)).
- **Place on the map** Forms for hospitals, clinics, blood banks and other places no longer ask for a Google Maps link. The person searches a name, taps the map or uses the present location, and the coordinates fill in by themselves. The point stays optional ([ADR-0010](./docs/adr/ADR-0010-map-point-picker.md)).
- **Map page** The map fills the page. A small card at the bottom centre holds the search, the list that opens on demand, and the route. A visitor far from Thakurgaon still sees the town and its places.
- **Sign-out** goes straight to the login page without a full page reload, in Web and Admin.
- **Contribute links** stay in the top bar, the mobile menu and empty lists. The account pages and list headers no longer repeat them.
- **Lists** return 10 records by default.
- **Reverted at the owner's request**: a wider redesign of the home, directory, login and Admin screens. Those keep their earlier look.
- **Notifications** An open page asks only for the unread count (`GET /me/notifications/unread-count`). The list loads in pages of ten when the bell is opened.
- **Date picker** The month title opens the months and the year above them opens the years. Donation dates cannot be in the future.
- **Fixes from the code review** Search takes characters such as `[` without an error, and one kind of result no longer pushes out the others. The five posts a day are counted on their own, so deleting a post does not give a turn back (migration 0016). Suspended people leave the donor list, donor and account names pass the same safety check as posts, a page asks for the same record once, and deleting a post, a comment or a donor profile asks first.
- **Rules**: `.agents/rules/19-database-migrations.md` is restored after an accidental deletion. Profile changes and notification marks are rate limited.

### Follow-up UI, donor card & assistant pass (2026-12-31)

- **Donor card (`/blood-donation/card`)**: Expanded to 28 designs (`ribbon`, `aurora`, `medal`, `horizon`, `alpona`, `prism`), redesigned `arch`, `glow`, `duotone`, and `heart` with distinct layouts, upgraded background cutout quality (original RGB pixels + cleaned alpha matte + WebP `quality: 96`), removed the older demo portrait (`demo-c.webp`), and added download confirmation notice + one-click share caption copy.
- **Directory cards & profiles**: Redesigned `/doctors`, `/clinics`, `/blood-banks`, `/pharmacies`, `/ambulances`, `/nearby`, `/test-prices`, and `/blood-donation` donor cards with a clean, consistent `rounded-2xl` style (without left hover bars) and matching rounded avatar rings; polished doctor and clinic profile headers (including real approved rating badge on doctor profile).
- **Home & Community**: Added `BloodDonorsSection` and `CommunityPostsSection` previews to the Home page, fixed community post & comment Google avatar display (keeping anonymous posts private), made feed post cards clickable to open `/community/:id`, showed full blood-need details & readable contact phone numbers, and added `জরুরি • আজ লাগবে` / `জরুরি • আগামীকাল` urgency badges.
- **Guided tour**: Expanded sequential tour to cover all navigation links first and then Home page sections top-to-bottom (including `blood-donors` and `community-posts`), with polished button spacing.
- **AI Search (`/assistant`)**: Added Bengali/Banglish specialty matching (including `gaine`/`gyne`/`গাইনি`), strict specialty filtering, honest APPROVED-review ranking, and lowest published visit-fee sorting (`asksForLowFee`).
- **Open data note**: Several blood banks and pharmacies in `facilities.data.ts` still await verified public phone numbers and opening hours before `কল করুন` appears on every card.

## Historical Snapshot (2026-12-18, pre-integration audit)

> The phase table and narrative below were last maintained at Phase 04B and are **historical**. The verified state of the repository is:
>
> - **Implemented locally:** Web (37 pages) and Admin (35 pages) on mock data; `apps/api` (Hono, Drizzle with 32 tables and 3 migrations, Better Auth Google OAuth, R2 uploads, Cloudflare Workers config); shared Zod contracts and a typed API client. The backend tracker with its own phase numbering is [docs/backend/DEVELOPMENT_PROGRESS.md](./docs/backend/DEVELOPMENT_PROGRESS.md) (mapping note in [PROJECT_ROADMAP.md](./PROJECT_ROADMAP.md)).
> - **Not done:** Web/Admin are **not** integrated with the API (next phase, awaiting owner approval); live Google OAuth, a real PostgreSQL/Neon database, deployed same-site topology and Cloudflare deployment are unverified; no CI workflow exists (`.github/` was removed in `4e703dd`).
> - **Audit result:** [docs/audits/PRE_INTEGRATION_AUDIT.md](./docs/audits/PRE_INTEGRATION_AUDIT.md) — status `CONDITIONALLY_READY`. Read-side integration may start; write flows and deployment are gated by the owner decisions and infrastructure items in its Sections 22–23.
> - **Verification (uncached, after the audit changes):** `format:check`, `lint`, `typecheck`, `test` (API 158, contracts 11, api-client 13, ui 5, utils 3, mock-api 1) and `build` all passed; `db:check` passed; `npm audit --omit=dev` reports 8 moderate and 0 high/critical advisories.
> - **Uncommitted:** the audit work is on branch `chore/pre-integration-audit`, not yet committed, pushed or reviewed.

### Form map, live community and policy pages (2026-12-30)

- **Map field:** the search shows a skeleton, understands common Banglish spellings, gives up after seven seconds with a retry button, and the map can be closed again. See [ADR-0010](./docs/adr/ADR-0010-map-point-picker.md).
- **Search boxes:** text typed before the page is ready is now searched. This was lost on every page with a search box.
- **Community:** likes and comments notify by name, deleted posts leave the open feed, and new posts show at once for readers at the top. See [ADR-0006](./docs/adr/ADR-0006-community-posts-and-blood-donors.md).
- **Pages:** terms, privacy, medical disclaimer, about and the FAQ describe the features that exist today. The texts are in `apps/web/constants/policy.constant.ts` and `privacy.constant.ts`. No lawyer has read them.
- **Open:** there is no public contact address.

### Waiting work, account deletion and visitor count (2026-12-30)

- **Staff notices:** admins hear in the bell about new submissions, reviews and reported texts. The Admin overview counts reported texts, and waiting lists show the oldest first.
- **Authors:** a review's author hears the decision, and the author of a hidden post or comment hears that too.
- **Account deletion:** a person can delete the own account in the settings. `DELETE /api/v1/me` removes what they wrote and their login, and keeps published directory facts without the name. An admin has to give up the role first.
- **Visitor count:** Cloudflare Web Analytics is on for the domain with automatic setup, so Cloudflare adds its script to the pages by itself. The repository holds no code for it. The privacy page names it.

### Two roles and publishing after three days (2026-12-30)

- **Roles:** only `USER` and `ADMIN` remain. Migration `0017_two_roles` drops `role_delegations`, and the delegation routes are gone.
- **Publishing:** an hourly cron trigger publishes chamber times, opening hours and plain reviews that waited three days. Phone numbers, addresses, fees, prices, blood banks and new records wait for an admin ([ADR-0011](./docs/adr/ADR-0011-publish-after-three-days.md)).
- **Admin:** the lists have the filter "নিজে থেকে প্রকাশিত" with an undo button, and the bell says when something published by itself.
- **Web on phones:** the community item in the bottom bar is a raised + button that opens the new-post window, and the account menu scrolls without a scrollbar.

---

### Answers without the model, home height and word list (2026-12-30)

- **AI search:** the free daily model allowance ran out on 2026-12-30, and the word rules sent every unclear text to medicine. They now answer "not understood" with example questions unless the text names a problem, a doctor or a place, and they know more Banglish words. The model stays on for every kind of question. See [ADR-0007](./docs/adr/ADR-0007-ai-doctor-finder.md).
- **Home:** on wide screens the first section fills the screen together with the menu.
- **Words that wait for an admin** moved to `apps/api/src/utils/rude-words.ts`, with the owner's longer list.
- **Development server:** pages lost their styles after loading since 76ec290. Fixed in `global-error.tsx` of both apps.

### Photos in Admin (2026-12-30)

- **Cause:** a Server Action takes 1 MB by default, so a form with a larger photo was refused and nothing reached R2 or the database. A 3.2 MB photo reproduced it.
- **Fix:** the browser scales a photo to 1,600 pixels before it is sent ([shrink-photo.ts](./packages/ui/src/lib/shrink-photo.ts)), Admin accepts 6 MB, and a refused upload shows the reason the API gave.
- **Lists and forms:** the directory tables show the photo before the name, and the facility, doctor and visitor guide forms show the photo that is stored now.

## Current Phase

- **Active Phase:** Phase 04B — Frontend Engineering Foundation (`IN_REVIEW`)
- **Milestone Status:** Phase 01 Discovery Foundation: `COMPLETED` | Phase 02 Reconciled Requirements: `COMPLETED` _(merged via PR `#5`)_ | Phase 03 Design Handoff: `COMPLETED` _(merged via PR `#5`)_ | Phase 04A Agentic Foundation: `COMPLETED` _(merged via PR `#6`)_ | Phase 04B Frontend Foundation: `IN_REVIEW` | Android Track (Phase 06): `DEFERRED` _(proposed amendment)_

---

## Phase Summary

| Phase    | Name                                              | Status                                                         |
| -------- | ------------------------------------------------- | -------------------------------------------------------------- |
| Phase 00 | Project Initialization & Documentation Foundation | `COMPLETED`                                                    |
| Phase 01 | Product Discovery and Research                    | `COMPLETED` _(with deferred field validation)_                 |
| Phase 02 | Requirements Engineering                          | `COMPLETED` _(merged via PR `#5`)_                             |
| Phase 03 | Product Design and UI/UX                          | `COMPLETED` _(merged via PR `#5`)_                             |
| Phase 04 | Frontend Engineering Foundation                   | `IN_PROGRESS` _(Phase 04A `COMPLETED`; Phase 04B `IN_REVIEW`)_ |
| Phase 05 | Web Frontend Development                          | `NOT_STARTED`                                                  |
| Phase 06 | Android Frontend Development                      | `DEFERRED` _(proposed amendment)_                              |
| Phase 07 | Admin Frontend and Product Validation             | `NOT_STARTED`                                                  |
| Phase 08 | Backend System Architecture                       | `NOT_STARTED`                                                  |
| Phase 09 | Backend Development                               | `NOT_STARTED`                                                  |
| Phase 10 | Integration and Quality Assurance                 | `NOT_STARTED`                                                  |
| Phase 11 | Deployment and Pilot Release                      | `NOT_STARTED`                                                  |
| Phase 12 | Operations and Continuous Improvement             | `NOT_STARTED`                                                  |

---

## Completed Work (Verified)

- **Phase 00 (`COMPLETED`):** Repository foundation, governance, templates, and `.gitignore` merged via PR `#1` into `develop` (`7f23b4f`).
- **Phase 01 — Milestone A (`COMPLETED` locally on `docs/phase-01-product-discovery`):**
  - Created `PROJECT_CHARTER.md`, `PRODUCT_VISION.md`, `PROBLEM_STATEMENT.md` (`PROB-001`–`PROB-017`), `STAKEHOLDER_ANALYSIS.md`, `TARGET_AUDIENCE.md`, `USER_PERSONAS.md` (`PER-001`–`PER-007`), and `USER_JOURNEY.md`.
  - Conducted desk research (`DESK_RESEARCH.md`, `SRC-001`–`SRC-007`) and competitor verification (`COMPETITOR_ANALYSIS.md`).
  - Created `RESEARCH_PLAN.md` and Bengali field research instruments under `docs/01-discovery/field-research/`.
  - Created `DATA_SOURCE_CATALOG.md` (`DS-001`–`DS-014`), `FEASIBILITY_STUDY.md`, `RISK_REGISTER.md` (`RISK-001`–`RISK-018`), and `DISCOVERY_REPORT.md`.

---

- **Phase 02 — Requirements Engineering (`COMPLETED` via PR `#5`):** Updated all 16 requirements documents in `docs/02-requirements/` (`PR-001`–`PR-013`, `35 FEAT-*`, `FR-001`–`FR-031`, `NFR-001`–`NFR-026`, `BR-001`–`BR-037`, `US-001`–`US-015`, `AC-001`–`AC-046`, `MET-001`–`MET-013`, `REQ-RISK-001`–`REQ-RISK-020`) to reflect Thakurgaon-only scope, Web & Admin priority, Android deferral, Google Auth, multi-chamber doctors, clinics, blood banks (fees only), ambulances, external Google Maps links, approved-only reviews, separate complaint moderation, and role delegation.
- **Phase 03 — Product Design and UI/UX (`COMPLETED` via PR `#5`):** Inspected Figma `ewARX3sibODOaRUj6nbbR4` (`Page 1`, `0:1`) and created all 14 design handoff documents in `docs/03-design/` (`README.md`, `DESIGN_SYSTEM.md`, `DESIGN_INVENTORY.md`, `INFORMATION_ARCHITECTURE.md`, `ROUTE_MAP.md`, `USER_FLOWS.md`, `COMPONENT_INVENTORY.md`, `RESPONSIVE_DESIGN.md`, `ACCESSIBILITY_GUIDELINES.md`, `FIGMA_HANDOFF.md`, `DESIGN_ASSETS.md`, `DESIGN_QA_CHECKLIST.md`, `ADMIN_DESIGN.md`, `DESIGN_REPORT.md`).
- **Phase 04A — Agentic Engineering Foundation (`COMPLETED`, merged via PR `#6`):**
  - Updated root `AGENTS.md` (with orchestration/navigation) and added zero-duplication `CLAUDE.md` (`@AGENTS.md`).
  - Hardened `.agents/agents/` (`architect`, `ui-ux`, `debugger`, `reviewer`, `verifier`, `security-reviewer`, `healthcare-data-verifier`), `.agents/rules/` (`00`–`17`), `.agents/skills/` (8 reused skills with licenses + 6 hardened Arogdisha skills), `.agents/ORCHESTRATION.md`, `.agents/mcp_config.json`, `.agents/README.md`, and [AGENTIC_FOUNDATION_QUALITY_REPORT.md](./docs/04-engineering/AGENTIC_FOUNDATION_QUALITY_REPORT.md).
  - Rewrote the folder structure rule for candidate workspaces; added explicit dependency/runtime/env/contract/Turbo/testing boundaries; updated applicable agent responsibilities and Antigravity/Codex/Claude Code discovery guidance; documented the proposed layout and Phase 04B constraints in [MONOREPO_ARCHITECTURE.md](./docs/04-engineering/MONOREPO_ARCHITECTURE.md).
- **Phase 04B — Frontend Engineering Foundation (`IN_REVIEW` on `chore/phase-04b-frontend-foundation`):**
  - Added npm Workspaces, Turborepo, ViNext Web/Admin apps, strict TypeScript, ESLint, Prettier, and a GitHub Actions CI workflow (the workflow and `.github/` templates were later removed in `4e703dd`; no CI is configured now).
  - Added 3-layer Global CSS (`packages/design-tokens/src/globals.css` with per-app `@source` boundaries), 28 `base-nova` `shadcn/ui` primitives, CVA `Button` (`action` + `loading`) & `LinkButton`, 6 accessible common form components (`FormInput`, `FormTextarea`, `FormSelect`, `FormCheckbox`, `FormAlert`, `SubmitButton`), controlled `ThakurgaonUpazilaSchema`, and Vitest unit tests (`contracts`, `mock-api`, `ui`).
  - Verified ViNext production builds and SSR previews for both apps; no Figma page implementation, backend, database, or mobile workspace was started.

---

## Work in Progress

- **Clinic directory UI (`feature/clinics-directory-figma`)**: Implementing Figma Page 1 node `21:647` at `/clinics`, with verified 390px and 768px responsive patterns, separated clinic types/mocks, filter cards, external Google Maps links, and a `/clinics/[slug]` detail route.
- **Clinic detail rating UI:** Added the shared doctor-style rating summary, five-star distribution, approved-only published-review panel and empty state for Figma node `21:785`. Prototype clinics have no approved reviews; review submission remains disabled until the authorized workflow exists.
- **Clinic demo fixtures and reuse:** Added explicitly fictional clinic names, contact details, prices and demo reviews, separate from approved records. Homepage preview records now derive from the clinic and doctor fixtures rather than duplicate them. Runtime verification pending.
- **Phase 04B Owner Review (`chore/phase-04b-frontend-foundation`):** Foundation implementation is complete locally and awaiting PR checks/review before Phase 05 page work.

---

## Pending Work

- **External GitHub Setup (Unverified):** Creation and linkage of GitHub Projects and branch protection rules remain unverified and unconfigured (remote `origin/develop` is active).
- **Phase 01 — Product Discovery and Research:** Ethical research plan, Thakurgaon field discovery, ecosystem mapping, and feasibility analysis.

---

## Blockers

- **Deferred Validation Exception (Phase 01 -> Phase 07):** Real field research in Thakurgaon is deferred by owner decision. Initial requirements (Phase 02) and frontend prototypes (Phases 03–07) are assumption-driven and **must** pass the mandatory field & usability validation checkpoint in Phase 07 before Phase 08 backend architecture or Phase 11 production release.

---

## Important Decisions

| Decision                                                                                               | Classification        | Notes                                                                                  |
| ------------------------------------------------------------------------------------------------------ | --------------------- | -------------------------------------------------------------------------------------- |
| MIT License (`Copyright (c) 2026 Md Rakib Ali`)                                                        | Confirmed             | Verified in local `LICENSE` file                                                       |
| Owner deferral of Milestone B field validation to Phase 07 (`2026-12-16`)                              | Confirmed             | Phase 02–07 proceed assumption-driven; mandatory checkpoint before Phase 08 & Phase 11 |
| Frontend-first, API-contract-first SDLC                                                                | Confirmed             | Governs Phases 00–12                                                                   |
| Monorepo, Web + Android + Admin, direct APK distribution                                               | Confirmed             | Product/architecture direction                                                         |
| Web/Admin foundation: npm Workspaces, Turborepo, ViNext, Tailwind v4, shadcn/ui, Zod contracts, Vitest | Confirmed             | ViNext build and local SSR runtime passed; Cloudflare deployment remains unverified    |
| Expo, Hono, Neon, Hyperdrive, Better Auth, Cloudflare deployment, MapLibre                             | Proposed (`PROPOSED`) | Validate in their authorized later phases; Android remains deferred                    |

---

## Verification Results

- `npm ci` — `PASS`; reproducible workspace install completed. npm reports four moderate dependency advisories.
- `npm run format:check` — `PASS`.
- `npm run lint` — `PASS` for all five workspaces with lint scripts.
- `npm run typecheck` — `PASS` for all five workspaces with typecheck scripts.
- `npm test` — `PASS`; 5 contract/mock tests passed.
- `npm run build` — `PASS`; ViNext production builds completed for Web and Admin.
- `npm run start --workspace=@arogdisha/web` and `npm run start --workspace=@arogdisha/admin` — `PASS`; production previews returned HTTP 200 and server-rendered their foundation and mock API labels.
- `npm audit --omit=dev` — `PASS WITH NON-BLOCKING WARNINGS`; four moderate findings remain in ViNext and transitive dependencies; no high/critical findings. Cloudflare deployment remains unverified.

---

## Next Recommended Action

1. Owner review of `chore/pre-integration-audit` and of [docs/audits/PRE_INTEGRATION_AUDIT.md](./docs/audits/PRE_INTEGRATION_AUDIT.md); decisions listed in its Section 24 step 1.
2. Stand up an isolated PostgreSQL, apply the migrations and the recommended additive migration set, and add real-database tests.
3. After explicit owner approval, start the API integration phase in the order given in the audit report. The Phase 07 field/usability validation checkpoint still applies before Phase 11.
