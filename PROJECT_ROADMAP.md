# Project Roadmap — Arogdisha (আরোগদিশা)

This roadmap defines the 13-phase, frontend-first, documentation-first software development lifecycle (SDLC) for **Arogdisha**.

> **Note:** Deadlines and completion percentages are intentionally omitted until Phase 01 discovery and Phase 02 scoping provide evidence-based estimates.
> **Proposed Roadmap Amendment (`2026-12-17` — Pending Owner Sign-Off):** Prioritize **Public Website** and **Admin & Moderation Portal** for Release `1.0` (Thakurgaon district only) and **defer Android native app development (Phase 06) and APK distribution** until after Web & Admin foundation/pilot progress.

> **Implementation Snapshot (pre-integration audit):** Phases 05 and 07 (Web/Admin pages, mock data) and Phases 08–09 (backend architecture and API: Hono, Drizzle, Better Auth, R2, contracts, api-client) have been implemented locally ahead of the formal status updates below; the per-phase `Current Status` lines are owner-controlled and are annotated, not changed, here. `docs/backend/DEVELOPMENT_PROGRESS.md` uses its own internal phase numbers (its "Phase 10 — Complete Web & Admin API Integration" is this roadmap's Phase 10). **Web/Admin are not yet integrated with the API; integration is not approved yet.** The Complaints module was removed from scope by the owner. No CI workflow is configured.

---

## Phase 00 — Project Initialization

- **Objective:** Establish a clean, secure, documentation-first repository foundation, governance rules, and contributor workflows before product discovery or coding begins.
- **Dependencies:** Repository creation (`arogdisha`) and MIT License selection.
- **Major Tasks:**
  - Inspect repository state and preserve existing license.
  - Create phase-aligned documentation structure (`docs/`) and ADR template.
  - Author root `README.md`, `PROJECT_CONTEXT.md`, `PROJECT_ROADMAP.md`, `DEVELOPMENT_PROGRESS.md`, `AGENTS.md`, `CONTRIBUTING.md`, `SECURITY.md`, `.gitignore`, and `.github/` templates *(the `.github/` templates and CI workflow were later removed in commit `4e703dd`)*.
- **Deliverables:** All Phase 00 root and `docs/` foundation files.
- **Acceptance Criteria:** All required documents are consistent, free of fabricated data/claims, follow frontend-first sequencing, and pass local validation checks.
- **Exit Conditions:** Project owner reviews and approves Phase 00 deliverables.
- **Current Status:** `COMPLETED` *(Verified on `develop` via PR `#1`)*

---

## Phase 01 — Product Discovery and Research

- **Objective:** Validate problem hypotheses, map the Thakurgaon healthcare ecosystem, identify reliable data sources, and assess operational/legal feasibility.
- **Dependencies:** Phase 00 completed.
- **Owner Deferral Exception (`2026-12-16`):** Discovery Foundation (Milestone A) is approved and complete. Actual field validation (Milestone B: patient/caregiver/health-worker interviews and on-site observations) is **explicitly deferred** to **Phase 07 — Admin Frontend and Product Validation**. Phase 02 proceeds using desk research, public data, competitor analysis, and documented assumptions.
- **Major Tasks:**
  - Design ethical, privacy-safe field research plan (no patient medical records or NID collection).
  - Conduct user discovery with target segments in Thakurgaon *(deferred to Phase 07)*.
  - Map Thakurgaon 250-bed General Hospital departments, nearby diagnostic centers, and pharmacies *(desk registry complete; on-site mapping deferred to Phase 07)*.
  - Analyze existing healthcare/civic solutions and data verification constraints.
- **Deliverables:** Research plan, desk research, competitor analysis, field instruments, data catalog, feasibility report, risk register, and discovery report in `docs/01-discovery/`.
- **Acceptance Criteria:** Problem hypotheses are framed with desk evidence; field validation instruments are ready; deferral risks and mandatory Phase 07 validation checkpoint are documented.
- **Exit Conditions:** Discovery Foundation approved by project owner with explicit deferral exception.
- **Current Status:** `COMPLETED` *(Completed with deferred field validation — Milestone B deferred to Phase 07)*

---

## Phase 02 — Requirements Engineering

- **Objective:** Translate validated discovery insights into an approved MVP scope, functional/non-functional requirements, and a database-agnostic preliminary domain model.
- **Dependencies:** Phase 01 Discovery Foundation completed (proceeding under owner-approved field validation deferral; requirements will be assumption-driven until Phase 07 validation).
- **Major Tasks:**
  - Author PRD and SRS.
  - Define MVP feature matrix, out-of-scope boundaries, and business/moderation rules.
  - Write user stories with testable acceptance criteria.
  - Define preliminary domain model and NFRs (Bengali-first accessibility, offline support, security/privacy).
- **Deliverables:** PRD, SRS, MVP scope, business rules, user stories, preliminary domain model, and NFRs in `docs/02-requirements/`.
- **Acceptance Criteria:** Every MVP capability has clear acceptance criteria, verification rules, and privacy boundaries.
- **Exit Conditions:** MVP scope and requirements signed off by project owner.
- **Current Status:** `IN_REVIEW` *(Reconciled with Phase 03 design decisions; awaiting owner sign-off)*

---

## Phase 03 — Product Design and UI/UX

- **Objective:** Design an accessible, Bengali-first user experience across Public Website and Admin Portal (Android deferred) and prepare engineering handoff.
- **Dependencies:** Phase 02 reconciled requirements.
- **Major Tasks:**
  - Define information architecture, website route map, and admin operations workspace.
  - Document design system tokens (`#064E3B`, `#087F5B`, `Baloo Da 2`, `Manrope`), responsive rules, and WCAG 2.2 AA guidelines.
  - Inventory Figma Page 1 (`0:1`) screens, prototype overlays, and missing/residual states in `docs/03-design/`.
- **Deliverables:** 13 design handoff documents + README in `docs/03-design/` and Phase 04 Agent Migration Inventory in `docs/04-engineering/AGENT_MIGRATION_INVENTORY.md`.
- **Acceptance Criteria:** Core citizen, contribution, review, and moderation journeys mapped to Figma frames and requirements.
- **Exit Conditions:** Design specifications and Android deferral amendment approved by project owner.
- **Current Status:** `IN_REVIEW` *(Design handoff complete; usability validation deferred to Phase 07)*

---

## Phase 04 — Frontend Engineering Foundation

- **Objective:** Establish the Web/Admin monorepo, shared API contracts, mock API, design tokens, UI primitives, and testing foundations (CI was set up and later removed).
- **Dependencies:** Phase 03 completed.
- **Major Tasks:**
  - Use the Zentonest project as the ViNext reference; verify only the required Web/Admin build and runtime paths and record the decision in `docs/adr/`.
  - Initialize npm Workspaces, Turborepo, strict TypeScript, ESLint, and Prettier (GitHub Actions was added, then removed in `4e703dd`).
  - Create `apps/web`, `apps/admin`, and the justified shared `ui`, `design-tokens`, `contracts`, and `mock-api` packages.
  - Add shared semantic tokens, Tailwind CSS v4, shadcn/ui primitives, Zod contracts, contract-valid mocks, and basic tests.
  - Keep Figma page implementation in Phase 05/07; defer Android-specific Expo/MapLibre validation until that track is resumed.
- **Deliverables:** Working Web/Admin monorepo foundation, ViNext ADR, shared contracts package, mock API infrastructure, baseline tests, and engineering docs in `docs/04-engineering/`.
- **Acceptance Criteria:** Shared contracts compile cleanly, mock API serves contract-valid data, and baseline tests/linters pass.
- **Exit Conditions:** Frontend foundation verified and ready for parallel app development.
- **Current Status:** `IN_PROGRESS` *(Phase 04A completed; Phase 04B implementation in review; foundation is in use by the implemented apps)*

---

## Phase 05 — Web Frontend Development

- **Objective:** Build the public Arogdisha website using shared contracts and mock API implementations.
- **Dependencies:** Phase 04 completed.
- **Major Tasks:**
  - Implement Bengali-first public pages (directories, price comparisons, hospital navigation, maps, emergency contacts, APK download page).
  - Integrate TanStack Query, React Hook Form, Zod validation, and mock API client.
  - Ensure responsive, accessible UI independent of backend database details.
- **Deliverables:** Public website frontend application and component/integration tests.
- **Acceptance Criteria:** All MVP web user stories work end-to-end against mock APIs with passing unit/component tests.
- **Exit Conditions:** Web frontend passes internal review.
- **Current Status:** `NOT_STARTED` in the owner tracker *(Web pages exist locally against mock data; no Web unit/component tests yet; TanStack Query and React Hook Form are not installed)*

---

## Phase 06 — Android Frontend Development *(PROPOSED DEFERRED)*

- **Objective:** Build the Android mobile application with mock data integration, accessibility, and preliminary offline support.
- **Dependencies:** Phase 04 completed and explicit owner decision to resume Android track.
- **Major Tasks:**
  - Implement Expo Router navigation and NativeWind screens.
  - Integrate shared contracts, mock API client, and preliminary Expo SQLite offline caching.
  - Optimize for low-end Android devices, Bengali typography, and screen-reader accessibility.
- **Deliverables:** Android frontend application and mobile component tests.
- **Acceptance Criteria:** Core citizen flows work smoothly online and in offline-cached mode against mock data.
- **Exit Conditions:** Android frontend passes internal review.
- **Current Status:** `DEFERRED` *(Proposed amendment — prioritized Public Web & Admin Portal first)*

---

## Phase 07 — Admin Frontend and Product Validation

- **Objective:** Build the administration and moderation portal frontend and validate the complete frontend product experience with users and moderators.
- **Dependencies:** Phases 05 and 06 completed (or sufficiently mature for integrated validation).
- **Major Tasks:**
  - Implement moderation queues, facility/price verification workflows, and safe incident/correction review UIs.
  - **Execute deferred Phase 01 Milestone B field research** (patient, caregiver, health worker, and service provider interviews + non-intrusive Thakurgaon observations) using functional frontend prototypes.
  - Conduct frontend usability validation and requirements refinement against real user feedback.
  - Update domain models and contracts based on field and usability validation.
- **Deliverables:** Admin frontend application, sanitized field validation findings (`docs/01-discovery/field-research/FINDINGS_TEMPLATE.md`), usability validation report, and refined requirements/contracts.
- **Acceptance Criteria:** Moderators can complete verification workflows against mock APIs; deferred field research and usability validation are completed and documented; frontend requirements are stabilized.
- **Exit Conditions:** **Mandatory Validation Checkpoint:** Field research and usability validation must be completed and reviewed before detailed backend architecture (Phase 08) and production release (Phase 11).
- **Current Status:** `NOT_STARTED` in the owner tracker *(Admin pages exist locally against mock data; field research remains deferred)*

---

## Phase 08 — Backend System Architecture

- **Objective:** Design the production backend architecture, database schema, security controls, and OpenAPI specification informed by validated frontend requirements.
- **Dependencies:** Phase 07 completed.
- **Major Tasks:**
  - Author System Context, C4 diagrams, HLD, and LLD.
  - Design detailed ERD, Neon PostgreSQL / Drizzle schema, and data dictionary (with ADR confirming database choice).
  - Author sequence/state diagrams, threat model, security architecture, and OpenAPI specification.
- **Deliverables:** Complete architecture package in `docs/05-architecture/` and backend ADRs in `docs/adr/`.
- **Acceptance Criteria:** All frontend contracts map cleanly to OpenAPI endpoints, database schema, and authorization rules.
- **Exit Conditions:** Backend architecture and security design reviewed and approved.
- **Current Status:** `NOT_STARTED` in the owner tracker *(architecture docs exist in `docs/backend/`; stack recorded in [ADR-0002](./docs/adr/ADR-0002-backend-stack.md); owner review pending)*

---

## Phase 09 — Backend Development

- **Objective:** Implement the Hono modular monolith API, Neon PostgreSQL database, Better Auth authentication, moderation workflows, and automated backend tests.
- **Dependencies:** Phase 08 completed.
- **Major Tasks:**
  - Implement Hono REST API modules matching OpenAPI contracts.
  - Configure Drizzle ORM migrations, Neon PostgreSQL, and Cloudflare Hyperdrive.
  - Implement Better Auth, RBAC/authorization, verification workflows, rate limiting, and Turnstile integration.
  - Write unit and integration tests for all business rules and security boundaries.
- **Deliverables:** Backend API codebase, database migrations, and passing backend test suite.
- **Acceptance Criteria:** API passes contract, authorization, and integration tests without exposing sensitive data.
- **Exit Conditions:** Backend feature-complete and ready for frontend integration.
- **Current Status:** `NOT_STARTED` in the owner tracker *(implemented locally in `apps/api`; see `docs/backend/DEVELOPMENT_PROGRESS.md`; live Google OAuth and external Neon database unverified)*

---

## Phase 10 — Integration and Quality Assurance

- **Objective:** Replace mock APIs with the real backend, execute comprehensive E2E, accessibility, performance, and security testing, and complete UAT.
- **Dependencies:** Phases 07 and 09 completed.
- **Major Tasks:**
  - Integrate Web, Android, and Admin frontends with live backend APIs.
  - Run Playwright (web) and Maestro (Android) E2E suites.
  - Conduct security/privacy/legal compliance review, accessibility audit, and performance/offline testing.
  - Execute User Acceptance Testing (UAT) for the Thakurgaon pilot scope.
- **Deliverables:** Integrated applications and QA/security/UAT sign-off reports in `docs/06-testing/`.
- **Acceptance Criteria:** All critical/high defects resolved, security & legal compliance review passed, and UAT approved.
- **Exit Conditions:** Pilot release readiness approved.
- **Current Status:** `NOT_STARTED` *(next phase; awaiting owner approval after the pre-integration audit)*

---

## Phase 11 — Deployment and Pilot Release

- **Objective:** Deploy production infrastructure on Cloudflare, publish the website and signed Android APK, seed initial verified Thakurgaon data, and launch the pilot.
- **Dependencies:** Phase 10 completed.
- **Major Tasks:**
  - Provision Cloudflare Workers, R2, DNS, CDN, WAF, and Hyperdrive/Neon production environments.
  - Build signed release Android APK, generate checksums, and publish via the official website with installation instructions.
  - Seed initial human-verified Thakurgaon healthcare records.
  - Enable monitoring, alerting, and launch the Thakurgaon pilot.
- **Deliverables:** Production deployment, signed APK distribution, verified pilot dataset, and release docs in `docs/07-deployment/`.
- **Acceptance Criteria:** Public website, Admin portal, API, and signed APK download operate reliably under monitoring.
- **Exit Conditions:** Pilot live and stable.
- **Current Status:** `NOT_STARTED`

---

## Phase 12 — Operations and Continuous Improvement

- **Objective:** Maintain platform reliability, keep healthcare information accurate through periodic re-verification, and iterate based on pilot feedback.
- **Dependencies:** Phase 11 completed.
- **Major Tasks:**
  - Monitor uptime, errors, and security alerts; manage backups and incidents.
  - Execute scheduled re-verification of hospital, doctor, diagnostic, and pharmacy records.
  - Triage user feedback, fix bugs, and plan post-pilot expansion across Bangladesh.
- **Deliverables:** Operational runbooks, verification logs, and iteration plans in `docs/08-operations/`.
- **Acceptance Criteria:** SLAs/verification cadences met and post-pilot roadmap updated.
- **Exit Conditions:** Ongoing lifecycle phase.
- **Current Status:** `NOT_STARTED`
