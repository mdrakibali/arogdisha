# Consolidated Requirements Report — Arogdisha

- **Document Status:** `IN_REVIEW` (Phase 02 — Assumption-Driven Baseline)
- **Methodology:** Documentation-first, frontend-first, API-contract-first requirements engineering grounded in Phase 01 desk research (`SRC-001`–`SRC-007`) and owner-approved research deferral to Phase 07.

---

## 1. Executive Summary & Inventory Counts

| Artifact | Count | Scope Summary |
| --- | --- | --- |
| Product Modules (`MOD-01`–`MOD-10`) | 10 | Hospital, Doctor, Diagnostic, Pharmacy/Medicine, Map, Search, Assistance, Community, Admin, Platform |
| Product Requirements (`PR-001`–`PR-010`) | 10 | Mapped to Phase 01 `PROB-001`–`PROB-017` |
| Total Features (`FEAT-*`) | 31 | **Release 1.0 MVP:** 22 (`18 MUST_HAVE`, `4 SHOULD_HAVE`) · **Release 1.5:** 7 · **Release 2.0:** 2 |
| Functional Requirements (`FR-001`–`FR-025`) | 25 | Covers Web, Android, Admin, offline, stale-data, and APK distribution |
| Non-Functional Requirements (`NFR-001`–`NFR-024`) | 24 | Performance, WCAG 2.2 AA target, Security, Privacy, Reliability, Maintainability, Compatibility, Scalability |
| Business Rules (`BR-001`–`BR-029`) | 29 | Public info, verification, diagnostic pricing, doctor schedules, medicine, community, admin |
| User Stories (`US-001`–`US-013`) | 13 | End-to-end journeys across citizens, caregivers, elderly, offline users, contributors, moderators, admins |
| Acceptance Criteria (`AC-001`–`AC-036`) | 36 | Testable Given/When/Then criteria (0 executed in Phase 02) |
| Requirements Risks (`REQ-RISK-001`–`REQ-RISK-017`) | 17 | Extends Phase 01 `RISK-001`–`RISK-019` |

---

## 2. Platform Breakdown

- **Public Website (`1.0`):** Bengali-first hospital navigation, doctor schedules, diagnostic test price comparisons, pharmacy directory, map/list discovery, global search, emergency contacts/GRS guides, Turnstile-protected correction requests, and the official signed Android APK download page (`FEAT-PLATFORM-003`).
- **Android Mobile Application (`1.0`):** Core discovery, optional GPS/manual area fallback, and native SQLite offline caching (`FEAT-PLATFORM-002`) with explicit stale-data indicators (`FR-024`).
- **Administration & Moderation Portal (`1.0`):** Authenticated RBAC (`Moderator`, `Administrator`, `Super Administrator`), entity CRUD with source/verification timestamps, human moderation queue with PII redaction, and immutable audit logging.

---

## 3. Research Assumptions, Risks & Outstanding Decisions

- **Assumption-Driven Baseline:** All citizen-facing requirements remain provisional until **Phase 07** field interviews and prototype usability testing in Thakurgaon.
- **Owner Decisions Needed Before Treating MVP as Final:**
  1. Approve the **Release 1.0** scope (18 `MUST_HAVE` + 4 `SHOULD_HAVE` features) and **Release 1.5 / 2.0** deferrals in [MVP_SCOPE.md](./MVP_SCOPE.md).
  2. Confirm provisional NFR targets (e.g., WCAG 2.2 AA, Android 8.0+, offline SQLite scope) and authorize **Phase 03 — Product Design and UI/UX**.
- **Mandatory Gates:**
  - **Phase 04:** Technical PoCs (ViNext vs. Next.js+OpenNext, Expo/NativeWind, MapLibre) + ADRs.
  - **Phase 07:** Mandatory field & usability validation checkpoint before Phase 08 backend architecture and Phase 11 production release.
  - **Pre-Phase 11:** Qualified local legal & privacy compliance review.

---

## 4. Phase 03 Readiness Assessment

- **Status:** `READY_FOR_REVIEW` — All conceptual domain entities (`DOMAIN_MODEL.md`), API-facing operations (`API_CONTRACT_OVERVIEW.md`), user stories, and platform feature boundaries are defined for **Phase 03 — Product Design and UI/UX** (information architecture, sitemap, mobile screen map, wireframes, and Bengali-first design system), pending project owner sign-off on Phase 02.
