# Product Requirements Document (PRD) — Arogdisha (আরোগদিশা)

- **Document Status:** `IN_REVIEW` (Phase 02 — Assumption-Driven Baseline)
- **Bengali Tagline:** সঠিক তথ্য, সুস্থতার পথে। | **English Tagline:** Your direction to better healthcare.
- **Validation Notice:** Field research (Phase 01 Milestone B) was deferred to **Phase 07** by owner decision (`2026-12-16`). Requirements below are grounded in Phase 01 desk research (`SRC-001`–`SRC-007`), competitor analysis, and documented assumptions, and are subject to Phase 07 field/usability validation.

---

## 1. Product Introduction & Vision

**Arogdisha (আরোগদিশা)** is an independent HealthTech and CivicTech platform designed to provide Bengali-first, human-verified healthcare navigation, service discovery, and price transparency—starting with **Thakurgaon 250-bed General Hospital** (`SRC-001`) and its surrounding healthcare ecosystem in Thakurgaon, Bangladesh.

**Vision:** Empower ordinary citizens—especially rural, elderly, and low-income patients and caregivers—to navigate physical healthcare facilities with clarity, transparent pricing, and reduced reliance on informal brokers (*dalals*).

---

## 2. Product Objectives & Problem Context

| Product Requirement ID | Objective | Linked Phase 01 Problem IDs | Evidence Basis |
| --- | --- | --- | --- |
| `PR-001` | Provide structured, plain-Bengali public hospital navigation and department/OPD guides | `PROB-001`, `PROB-002`, `PROB-004`, `PROB-017` | `SRC-001`, `SRC-007` (desk); field validation pending |
| `PR-002` | Surface last-known published doctor schedules with explicit verification timestamps | `PROB-005`, `PROB-013` | `SRC-001` (no schedule feed); field validation pending |
| `PR-003` | Enable neutral diagnostic center discovery and equivalent test price comparisons | `PROB-003`, `PROB-006`, `PROB-007` | `SRC-001`, `SRC-006`, `SRC-007`; field validation pending |
| `PR-004` | Provide pharmacy discovery and DGDA-linked medicine reference information | `PROB-008`, `PROB-009` | `SRC-002` (DGDA); field validation pending |
| `PR-005` | Support optional-permission map and location-based facility discovery | `PROB-001`, `PROB-007`, `PROB-008` | `SRC-001`, Competitor gap |
| `PR-006` | Deliver fast, Bengali-first unified search across facilities, doctors, tests, and medicines | `PROB-001`, `PROB-014`, `PROB-017` | `SRC-005`; field validation pending |
| `PR-007` | Provide offline-accessible emergency contacts, helplines (`16263`, `999`), and GRS guidance | `PROB-010`, `PROB-012` | `SRC-003`, `SRC-004` |
| `PR-008` | Enable abuse-protected community correction requests without exposing reporter PII | `PROB-011`, `PROB-012`, `PROB-013` | `SRC-003`, `SRC-004`; legal review required |
| `PR-009` | Provide an authenticated Admin & Moderation Portal enforcing human-in-the-loop verification | `PROB-011`, `PROB-013` | Governance & safety requirement |
| `PR-010` | Deliver a low-bandwidth Web platform, offline-capable Android app, and official signed APK distribution | `PROB-014`, `PROB-015`, `PROB-016` | `SRC-005`; APK trust pending Phase 07 validation |

---

## 3. Target Audiences & Core User Needs

- **Primary Users:** Patients and caregivers/family members traveling from rural upazilas or Thakurgaon Sadar who need fast, plain-Bengali navigation, transparent test prices, and emergency numbers without registration barriers.
- **Secondary Users:** Elderly and low-literacy citizens (large Bengali typography, high contrast, minimal steps) and healthcare workers/providers checking accuracy.
- **Operational Users:** Community contributors and platform moderators/administrators maintaining verified records.

---

## 4. Positioning, Value Proposition & Product Principles

- **Positioning:** A neutral civic healthcare **information and navigation** companion—distinct from telemedicine (DocTime, Shukhee), e-pharmacy (Arogga), and chamber serial apps (One Health).
- **Core Principles:**
  - Public browsing without mandatory registration.
  - Explicit source attribution and `last_verified_at` timestamps; never display missing prices as `0`.
  - Neutral sorting/presentation—never imply a cheaper or closer facility has superior clinical quality.
  - Mandatory human moderation before public publication; zero unverified personal allegations; zero patient medical record or NID collection.

---

## 5. Product Boundaries & Out-of-Scope Capabilities

- **Not Official Govt App:** Must carry clear disclaimers separating Arogdisha from DGHS/Thakurgaon 250-bed General Hospital.
- **Out of Scope:** Automated medical diagnosis, symptom checking, digital prescriptions, medication substitution advice, live hospital bed/queue feeds, appointment booking (unless separately justified later), online medicine sales, and unauthorized scraping of hospital systems.

---

## 6. Proposed Product Modules & Core Journeys

1. `MOD-01` Hospital Information & Navigation
2. `MOD-02` Doctor Discovery
3. `MOD-03` Diagnostic Services
4. `MOD-04` Medicine & Pharmacy
5. `MOD-05` Location & Navigation
6. `MOD-06` Unified Search & Discovery
7. `MOD-07` Citizen Assistance
8. `MOD-08` Community Contribution & Feedback
9. `MOD-09` Administration & Data Verification
10. `MOD-10` Platform, Accessibility & Distribution

**Core Journeys Covered:** Pre-visit preparation → Hospital arrival & department wayfinding → Doctor schedule check → Diagnostic center & price comparison → Pharmacy & emergency contact lookup → Correction submission → Moderator verification & publication.

---

## 7. MVP Objectives, Constraints, Assumptions & Risks

- **MVP Objective (Release 1.0):** Deliver a maintainable, end-to-end Thakurgaon pilot across Public Web, Android App (offline-capable + signed APK distribution), and Admin Moderation Portal.
- **Key Constraints:** Frontend-first, API-contract-first SDLC; provisional tech stack pending Phase 04 PoCs; independent operation without internal hospital IT integration; small moderation team capacity.
- **Key Assumptions:** Caregivers/patients will use Bengali-first web/mobile tools; diagnostic centers will share rate cards or allow public rate-board verification; Phase 07 field testing will validate APK sideloading and UX assumptions.
- **Success Criteria & Validation:** Defined in [SUCCESS_METRICS.md](./SUCCESS_METRICS.md) and gated by the mandatory Phase 07 checkpoint before Phase 08 backend architecture and Phase 11 release.
