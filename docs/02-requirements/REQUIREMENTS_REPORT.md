# Consolidated Requirements Report — Arogdisha

- **Document Status:** `IN_REVIEW` (Phase 02 — Reconciled with Phase 03 Design Baseline)
- **Methodology:** Documentation-first, frontend-first, API-contract-first requirements engineering grounded in Phase 01 desk research (`SRC-001`–`SRC-007`), owner-approved research deferral to Phase 07, and Phase 02–03 product reconciliation.

---

## 1. Executive Summary & Inventory Counts

| Artifact | Count | Scope Summary |
| --- | --- | --- |
| Product Modules (`MOD-01`–`MOD-12`) | 12 | Hospital, Doctor, Clinics/Diagnostics, Pharmacy/Medicine, External Directions, Search, Assistance, Community/Reviews, Admin/Delegation, Platform, Blood Bank, Ambulance |
| Product Requirements (`PR-001`–`PR-013`) | 13 | Mapped to Phase 01 `PROB-001`–`PROB-017` |
| Total Features (`FEAT-*`) | 35 | **Release 1.0 MVP:** 24 (`22 MUST_HAVE`, `2 SHOULD_HAVE`) · **Deferred (Android/1.5+):** 8 · **R2.0:** 2 · **Superseded:** 1 (`FEAT-MAP-001`) |
| Functional Requirements (`FR-001`–`FR-031`) | 31 | Covers Web, Admin, Google Auth, multi-chamber doctors, clinics, blood banks, ambulances, reviews, complaints (`FR-023`, `FR-025` deferred with Android) |
| Non-Functional Requirements (`NFR-001`–`NFR-026`) | 26 | Performance, WCAG 2.2 AA target, Security, Privacy, Rating & Live-Record Integrity (`NFR-004`, `NFR-012` deferred with Android) |
| Business Rules (`BR-001`–`BR-037`) | 37 | Public info, verification, diagnostic pricing, multi-chamber doctors, blood bank non-sale, medicine, contributions, approved-only ratings, separate complaint moderation, admin |
| User Stories (`US-001`–`US-015`) | 15 | End-to-end journeys (`US-008`, `US-009` deferred with Android) |
| Acceptance Criteria (`AC-001`–`AC-046`) | 46 | Testable Given/When/Then criteria (0 executed in Phase 02; `AC-034`, `AC-036` deferred with Android) |
| Requirements Risks (`REQ-RISK-001`–`REQ-RISK-020`) | 20 | Extends Phase 01 `RISK-001`–`RISK-019` |

---

## 2. Platform Breakdown

- **Public Website (`1.0` — Thakurgaon District Only):** Bengali-first hospital navigation, controlled-specialty multi-chamber doctor profiles, clinic/diagnostic services and comparable test prices, blood bank transfusion services/fees (no blood sales), pharmacy & ambulance directories, external Google Maps directions (no embedded map/distance/ETA), global search, emergency contacts/GRS guides, Google-authenticated contributions (6 categories + track/edit/withdraw/resubmit), approved-only ratings/reviews, and separate complaint submission.
- **Android Mobile Application (`DEFERRED`):** Native Android app, SQLite offline cache (`FEAT-PLATFORM-002`), and signed APK download (`FEAT-PLATFORM-003`) are deferred via proposed roadmap amendment.
- **Administration & Moderation Portal (`1.0`):** Authenticated RBAC (`User`, `Trusted Contributor`, `Verifier`, `Moderator`, `Admin`), entity CRUD with verification history, contributor delegation (`D19`), separate review vs. complaint moderation queues, live-record preservation during pending edits, and immutable audit logging.

---

## 3. Research Assumptions, Risks & Outstanding Decisions

- **Assumption-Driven Baseline:** All citizen-facing requirements remain provisional until **Phase 07** field interviews and prototype usability testing in Thakurgaon.
- **Owner Decisions Needed Before Treating MVP as Final:**
  1. Approve the reconciled **Release 1.0** scope in [MVP_SCOPE.md](./MVP_SCOPE.md) and the **Android deferral** roadmap amendment.
  2. Confirm provisional NFR targets (WCAG 2.2 AA, Google OAuth, external Google Maps links) and sign off on Phase 02 + Phase 03 design handoff.
- **Mandatory Gates:**
  - **Phase 04:** Technical PoCs (ViNext vs. Next.js+OpenNext, Cloudflare/Hyperdrive/Neon, Better Auth + Google OAuth) + ADRs.
  - **Phase 07:** Mandatory field & usability validation checkpoint before Phase 08 backend architecture and Phase 11 production release.
  - **Pre-Phase 11:** Qualified local legal & privacy compliance review.

---

## 4. Phase 03 Readiness Assessment

- **Status:** `IN_REVIEW` — Phase 02 requirements have been reconciled with the Phase 03 Figma design (`Page 1`), and Phase 03 design documentation (`docs/03-design/`) is prepared for owner review.
