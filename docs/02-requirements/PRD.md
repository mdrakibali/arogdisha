# Product Requirements Document (PRD) — Arogdisha (আরোগদিশা)

- **Document Status:** `IN_REVIEW` (Phase 02 — Reconciled with Phase 03 Design Baseline)
- **Bengali Tagline:** সঠিক তথ্য, সুস্থতার পথে। | **English Tagline:** Your direction to better healthcare.
- **Validation Notice:** Field research (Phase 01 Milestone B) was deferred to **Phase 07** by owner decision (`2026-12-16`). Requirements below are grounded in Phase 01 desk research (`SRC-001`–`SRC-007`), competitor analysis, and Phase 02–03 product reconciliation decisions, and remain subject to Phase 07 field/usability validation.
- **Platform Priority Amendment:** **Public Website** and **Administration & Moderation Portal** are the active Release `1.0` priorities for **Thakurgaon district only**. **Android native application development and APK distribution are deferred** (`PROPOSED` roadmap amendment pending owner sign-off).

---

## 1. Product Introduction & Vision

**Arogdisha (আরোগদিশা)** is an independent HealthTech and CivicTech platform designed to provide Bengali-first, human-verified healthcare navigation, service discovery, and price transparency—starting with **Thakurgaon 250-bed General Hospital** (`SRC-001`) and its surrounding healthcare ecosystem in Thakurgaon, Bangladesh.

**Vision:** Empower ordinary citizens—especially rural, elderly, and low-income patients and caregivers—to navigate physical healthcare facilities with clarity, transparent pricing, and reduced reliance on informal brokers (*dalals*).

---

## 2. Product Objectives & Problem Context

| Product Requirement ID | Objective | Linked Phase 01 Problem IDs | Evidence Basis |
| --- | --- | --- | --- |
| `PR-001` | Provide structured, plain-Bengali public hospital navigation and department/OPD guides | `PROB-001`, `PROB-002`, `PROB-004`, `PROB-017` | `SRC-001`, `SRC-007` (desk); field validation pending |
| `PR-002` | Surface controlled-specialty doctor profiles with multi-chamber schedules (independent weekly days, time slots, fees, contacts, sources, and verification history) | `PROB-005`, `PROB-013` | `SRC-001` (no schedule feed); field validation pending |
| `PR-003` | Enable neutral clinic & diagnostic center discovery (multiple services/tests) and comparable, sourced test price comparisons | `PROB-003`, `PROB-006`, `PROB-007` | `SRC-001`, `SRC-006`, `SRC-007`; field validation pending |
| `PR-004` | Provide verified pharmacy discovery (and deferred DGDA-linked medicine reference information in R1.5+) | `PROB-008`, `PROB-009` | `SRC-002` (DGDA); field validation pending |
| `PR-005` | Support external Google Maps direction handoffs without embedded maps, fabricated distances, or ETAs | `PROB-001`, `PROB-007`, `PROB-008` | `SRC-001`, Competitor gap |
| `PR-006` | Deliver fast, Bengali-first unified search across hospitals, doctors, clinics/diagnostics, blood banks, pharmacies, ambulances, and tests | `PROB-001`, `PROB-014`, `PROB-017` | `SRC-005`; field validation pending |
| `PR-007` | Provide emergency contacts, helplines (`16263`, `999`), hospital visitor guides, and official complaint channel references (GRS) | `PROB-010`, `PROB-012` | `SRC-003`, `SRC-004` |
| `PR-008` | Enable Google-authenticated community contributions (6 entity/correction categories), tracking/edit/withdraw/resubmit, and moderation before publication while preserving live records | `PROB-011`, `PROB-012`, `PROB-013` | `SRC-003`, `SRC-004`; legal review required |
| `PR-009` | Provide an authenticated Admin & Moderation Portal supporting contributor delegation (`Trusted Contributor`, `Verifier`, `Moderator`, `Admin`), separate review/complaint queues, and audit logs | `PROB-011`, `PROB-013` | Governance & safety requirement |
| `PR-010` | Deliver a low-bandwidth, WCAG 2.2 AA-targeted Public Website and Admin Portal (`1.0`); Android native app & signed APK distribution are **deferred** | `PROB-014`, `PROB-015`, `PROB-016` | `SRC-005`; Android deferred |
| `PR-011` | Provide a blood bank directory covering transfusion-related services, tests, and published service fees (explicitly **not** blood sales) | `PROB-001`, `PROB-010` | Desk & civic transparency scope |
| `PR-012` | Provide an ambulance directory with verified contact details and service coverage in Thakurgaon | `PROB-010` | `SRC-003`; field validation pending |
| `PR-013` | Support public ratings & reviews for doctors, clinics, and blood banks (calculated from approved reviews only) with separate complaint moderation | `PROB-011`, `PROB-012` | Governance & safety requirement |

---

## 3. Target Audiences & Core User Needs

- **Primary Users:** Patients and caregivers/family members traveling from rural upazilas or Thakurgaon Sadar who need fast, plain-Bengali navigation, transparent test prices, and emergency numbers without registration barriers.
- **Secondary Users:** Elderly and low-literacy citizens (large Bengali typography, high contrast, minimal steps) and healthcare workers/providers checking accuracy.
- **Operational Users:** Community contributors and platform moderators/administrators maintaining verified records.

---

## 4. Positioning, Value Proposition & Product Principles

- **Positioning:** A neutral civic healthcare **information and navigation** companion—distinct from telemedicine (DocTime, Shukhee), e-pharmacy (Arogga), and chamber serial apps (One Health).
- **Core Principles:**
  - Anonymous public browsing without login; Google authentication required for contributions, corrections, reviews, and complaints.
  - Explicit source attribution and `last_verified_at` timestamps; never display missing prices as `0` or fabricate distances/ETAs.
  - Neutral sorting/presentation—never imply a cheaper or closer facility has superior clinical quality.
  - Mandatory human moderation before public publication; preserve current published records while proposed edits await approval; zero unverified personal allegations; zero patient medical record or NID collection.

---

## 5. Product Boundaries & Out-of-Scope Capabilities

- **Not Official Govt App:** Must carry clear disclaimers separating Arogdisha from DGHS/Thakurgaon 250-bed General Hospital.
- **Out of Scope:** Automated medical diagnosis, symptom checking, digital prescriptions, medication substitution advice, live hospital bed/queue feeds, appointment booking (unless separately justified later), online medicine sales, and unauthorized scraping of hospital systems.

---

## 6. Proposed Product Modules & Core Journeys

1. `MOD-01` Hospital Information & Navigation
2. `MOD-02` Doctor Discovery (Controlled Specialties & Multi-Chamber)
3. `MOD-03` Clinics, Diagnostic Services & Test Prices
4. `MOD-04` Medicine & Pharmacy
5. `MOD-05` External Directions & Location
6. `MOD-06` Unified Search & Discovery
7. `MOD-07` Citizen Assistance & Emergency Contacts
8. `MOD-08` Community Contributions, Ratings/Reviews & Complaints
9. `MOD-09` Administration, Delegation & Data Verification
10. `MOD-10` Platform & Accessibility *(Android deferred)*
11. `MOD-11` Blood Bank Services
12. `MOD-12` Ambulance Directory

**Core Journeys Covered:** Pre-visit preparation → Hospital arrival & department wayfinding → Doctor multi-chamber schedule check → Clinic/diagnostic service & price comparison → Blood bank/pharmacy/ambulance/emergency lookup → External Google Maps directions → Google sign-in → Contribution/review/complaint submission & tracking → Moderator/Verifier review & publication.

---

## 7. MVP Objectives, Constraints, Assumptions & Risks

- **MVP Objective (Release 1.0):** Deliver a maintainable, end-to-end Thakurgaon-district pilot across **Public Website** and **Admin & Moderation Portal** (**Android native app deferred**).
- **Key Constraints:** Frontend-first, API-contract-first SDLC; provisional tech stack pending Phase 04 PoCs; independent operation without internal hospital IT integration; small moderation team capacity; external Google Maps links only (no embedded map).
- **Key Assumptions:** Citizens/caregivers will use Bengali-first web tools; diagnostic centers and blood banks will share rate cards or allow public rate-board verification; Google authentication provides sufficient accountability without deterring contributors (to be validated in Phase 07).
- **Success Criteria & Validation:** Defined in [SUCCESS_METRICS.md](./SUCCESS_METRICS.md) and gated by the mandatory Phase 07 checkpoint before Phase 08 backend architecture and Phase 11 release.
