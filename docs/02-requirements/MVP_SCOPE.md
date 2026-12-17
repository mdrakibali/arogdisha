# MVP Scope & Release Planning — Arogdisha

- **Document Status:** `IN_REVIEW` (Reconciled Proposed MVP Scope — Requires Project Owner Approval)
- **Prioritization Framework:** MoSCoW (`MUST_HAVE`, `SHOULD_HAVE`, `COULD_HAVE`, `WONT_HAVE_NOW`, `DEFERRED`)
- **Platform Priority Amendment:** **Public Website** and **Admin & Moderation Portal** are the active Release `1.0` priorities for **Thakurgaon district only**. **Android native app development and APK distribution are deferred** (`PROPOSED` amendment pending owner sign-off).

---

## 1. Release Strategy Overview

- **Release 1.0 — Initial MVP (Thakurgaon District Pilot — Web & Admin):** Minimum useful, human-verified healthcare navigation, directory, test price transparency, community contribution, rating/review, and moderation experience across Public Web and Admin Portal.
- **Release 1.5 — Community & Accessibility Expansion (plus Deferred Android Track Evaluation):** Expanded medicine catalog, advanced search/transliteration, PWA/update notifications, freshness automation helpers, and deferred Android native app + APK distribution if approved.
- **Release 2.0 — Intelligent & Multi-District Platform:** Multi-district expansion beyond Thakurgaon, Bengali voice/AI-assisted informational navigation (strictly non-diagnostic), assisted duplicate/moderation tools, and privacy-safe operational analytics.

---

## 2. Feature Scope & MoSCoW Classification

| Feature ID | Module | Description | Priority | Target Release | User Value | Evidence Confidence | Dependencies | Complexity | Safety / Ops Burden | Field Validation Req. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `FEAT-HOSP-001` | `MOD-01` | Hospital directory & facility profile | `MUST_HAVE` | `1.0` | High | `MODERATE` (`SRC-001`) | `FEAT-ADMIN-002` | Low | Low | Confirm needed fields |
| `FEAT-HOSP-002` | `MOD-01` | Departments, OPD hours & counter/floor wayfinding guide | `MUST_HAVE` | `1.0` | High | `LOW` | `FEAT-HOSP-001` | Medium | Medium (field mapping) | Observe OPD flow (Phase 07) |
| `FEAT-HOSP-003` | `MOD-01` | Published official hospital fee schedule | `SHOULD_HAVE` | `1.0` | Medium–High | `LOW` | `FEAT-HOSP-001` | Low | Low–Medium | Verify posted fee boards |
| `FEAT-DOC-001` | `MOD-02` | Doctor directory, controlled specialty categories & multi-chamber profiles | `MUST_HAVE` | `1.0` | High | `LOW` | `FEAT-ADMIN-002` | Medium | Medium | Verify public info sources |
| `FEAT-DOC-002` | `MOD-02` | Independent multi-chamber weekly days, time slots, fees, contacts, sources & verification history | `MUST_HAVE` | `1.0` | High | `LOW` | `FEAT-DOC-001` | Medium | High (staleness risk) | Audit schedule volatility |
| `FEAT-DOC-003` | `MOD-02` | Doctor filtering & contextual chamber/schedule correction request | `SHOULD_HAVE` | `1.0` | Medium | `LOW` | `FEAT-DOC-002`, `FEAT-COMM-001` | Low | Medium | Test filter usefulness |
| `FEAT-DIAG-001` | `MOD-03` | Clinic & diagnostic center directory, services & registration metadata | `MUST_HAVE` | `1.0` | High | `MODERATE` (`SRC-001`) | `FEAT-ADMIN-002` | Low–Medium | Medium | Confirm center metadata |
| `FEAT-DIAG-002` | `MOD-03` | Standardized medical test catalog & search | `MUST_HAVE` | `1.0` | High | `LOW` | `FEAT-ADMIN-002` | Medium | Medium | Validate Bengali test names |
| `FEAT-DIAG-003` | `MOD-03` | Comparable, sourced diagnostic test price comparison | `MUST_HAVE` | `1.0` | High | `LOW` (`SRC-006`, `SRC-007`) | `FEAT-DIAG-001`, `FEAT-DIAG-002` | Medium | High (rate-card checks) | Test price-card access |
| `FEAT-BLOOD-001` | `MOD-11` | Blood bank directory, transfusion-related services, tests & published service fees (no blood sales) | `MUST_HAVE` | `1.0` | High | `LOW` | `FEAT-ADMIN-002` | Medium | High (fee vs. sale clarity) | Verify blood bank fee boards |
| `FEAT-PHARM-001` | `MOD-04` | Pharmacy directory, opening hours & location | `MUST_HAVE` | `1.0` | High | `LOW` | `FEAT-ADMIN-002` | Low | Medium | Verify night-hour accuracy |
| `FEAT-PHARM-002` | `MOD-04` | DGDA-linked medicine directory & official MRP reference | `SHOULD_HAVE` | `1.5` | Medium–High | `MODERATE` (`SRC-002`) | `FEAT-ADMIN-002` | Medium | Medium (no Rx advice) | Test MRP lookup comprehension |
| `FEAT-PHARM-003` | `MOD-04` | Pharmacy-reported selling price comparison | `COULD_HAVE` | `1.5` | Medium | `LOW` | `FEAT-PHARM-001`, `FEAT-PHARM-002` | Medium | High (price disputes) | Check pharmacy participation |
| `FEAT-AMB-001` | `MOD-12` | Ambulance directory & emergency transport contacts | `MUST_HAVE` | `1.0` | High | `LOW` | `FEAT-ADMIN-002` | Low | Medium (availability disclaimer) | Verify local ambulance contacts |
| `FEAT-MAP-001` | `MOD-05` | *(REVISED — Removed from MVP)* Embedded MapLibre + OSM map view | `WONT_HAVE_NOW` | `—` | — | — | Replaced by `FEAT-MAP-002` | — | — | Replaced by external Google Maps |
| `FEAT-MAP-002` | `MOD-05` | *(REVISED)* External Google Maps direction links & upazila list filtering (no embedded map, distance, or ETA) | `MUST_HAVE` | `1.0` | High | `MODERATE` | Core directories | Low | Low (privacy-safe) | Validate external Maps handoff |
| `FEAT-SEARCH-001` | `MOD-06` | Global Bengali/English search, category results & empty states | `MUST_HAVE` | `1.0` | High | `MODERATE` (`SRC-005`) | Core directories | Medium | Low | Test search query phrasing |
| `FEAT-SEARCH-002` | `MOD-06` | Transliteration, spelling variants & local recent searches | `SHOULD_HAVE` | `1.5` | High | `LOW` | `FEAT-SEARCH-001` | Medium | Low | Collect common misspellings |
| `FEAT-SEARCH-003` | `MOD-06` | AI-assisted info navigation & Bengali voice search | `WONT_HAVE_NOW` | `2.0` | Medium | `LOW` | `FEAT-SEARCH-002` | High | High (non-diagnostic guardrail) | Defer to R2.0 |
| `FEAT-ASSIST-001` | `MOD-07` | Emergency contact directory & public helplines (`16263`, `999`) | `MUST_HAVE` | `1.0` | High | `MODERATE` (`SRC-003`) | `FEAT-ADMIN-002` | Low | Low (safety-critical) | Verify local ambulance numbers |
| `FEAT-ASSIST-002` | `MOD-07` | Visitor guides & official complaint channel references (GRS) | `SHOULD_HAVE` | `1.0` | Medium | `MODERATE` (`SRC-004`) | `FEAT-ASSIST-001` | Low | Low | Check GRS/16263 awareness |
| `FEAT-COMM-001` | `MOD-08` | *(REVISED)* Google-authenticated information correction request (preserves live record while pending) | `MUST_HAVE` | `1.0` | High | `LOW` | Google Auth + `FEAT-ADMIN-003` | Medium | High (PII/spam gate) | Test preferred report flow |
| `FEAT-COMM-002` | `MOD-08` | *(PROMOTED to 1.0)* Submit entity (doctor, clinic/diagnostic, blood bank, pharmacy, ambulance) & track/edit/withdraw/resubmit | `MUST_HAVE` | `1.0` | High | `LOW` | Google Auth + `FEAT-COMM-001` | Medium | High (moderation load) | Validate contributor flow |
| `FEAT-COMM-003` | `MOD-08` | *(PROMOTED to 1.0)* Google-authenticated complaint/experience submission with separate moderation workflow | `MUST_HAVE` | `1.0` | Medium–High | `LOW` | Google Auth + `FEAT-ADMIN-006` | Medium | Critical (retaliation/legal) | Legal review + safe UX test |
| `FEAT-REV-001` | `MOD-08` | Public ratings & reviews for doctors, clinics, and blood banks (calculated from approved reviews only) | `MUST_HAVE` | `1.0` | High | `LOW` | Google Auth + `FEAT-ADMIN-006` | Medium | High (defamation/spam) | Validate review moderation |
| `FEAT-ADMIN-001` | `MOD-09` | Admin authentication, RBAC (`User`, `Trusted Contributor`, `Verifier`, `Moderator`, `Admin`) & audit logging | `MUST_HAVE` | `1.0` | High (internal) | `MODERATE` | Auth PoC (Phase 04/08) | Medium | High (security) | Internal review |
| `FEAT-ADMIN-002` | `MOD-09` | Core entity CRUD & publication management (doctors/chambers, clinics/tests, blood banks, pharmacies, ambulances) | `MUST_HAVE` | `1.0` | High (internal) | `MODERATE` | `FEAT-ADMIN-001` | Medium | Medium | Moderator workflow test |
| `FEAT-ADMIN-003` | `MOD-09` | Human moderation & verification queue (preserving live records during pending edits) | `MUST_HAVE` | `1.0` | High (trust) | `MODERATE` | `FEAT-ADMIN-001`, `FEAT-COMM-001` | Medium | High (SLA/backlog) | Measure review speed (Phase 07) |
| `FEAT-ADMIN-006` | `MOD-09` | Contributor delegation (`Trusted Contributor` / `Verifier`) & separate review vs. complaint moderation queues | `MUST_HAVE` | `1.0` | High (governance) | `MODERATE` | `FEAT-ADMIN-001`, `FEAT-REV-001`, `FEAT-COMM-003` | Medium | High (privilege & safety) | Internal governance review |
| `FEAT-ADMIN-004` | `MOD-09` | Freshness monitoring, duplicate detection & archival | `SHOULD_HAVE` | `1.5` | Medium–High | `LOW` | `FEAT-ADMIN-002` | Medium | Low | Validate staleness rules |
| `FEAT-ADMIN-005` | `MOD-09` | Assisted moderation, multi-district & privacy-safe analytics | `WONT_HAVE_NOW` | `2.0` | Medium | `LOW` | `FEAT-ADMIN-004` | High | Medium | Defer to R2.0 |
| `FEAT-PLATFORM-001` | `MOD-10` | *(REVISED)* Bengali-first accessible Web & Admin UI (explicit states; Android UI deferred) | `MUST_HAVE` | `1.0` | High | `MODERATE` (`SRC-005`) | Design System (Phase 03) | Medium | Low | Usability test (Phase 07) |
| `FEAT-PLATFORM-002` | `MOD-10` | *(DEFERRED)* Android native offline SQLite cache for public data & emergency contacts | `DEFERRED` | `1.5+` | High | `MODERATE` (`SRC-005`) | Android track approval | Medium–High | Medium (stale indicators) | Deferred with Android |
| `FEAT-PLATFORM-003` | `MOD-10` | *(DEFERRED)* Official Website signed APK download, SHA-256 & install guide | `DEFERRED` | `1.5+` | High | `LOW` | Android track approval | Low–Medium | High (sideload trust) | Deferred with Android |
| `FEAT-PLATFORM-004` | `MOD-10` | In-app APK update notification & complementary Web PWA | `COULD_HAVE` | `1.5+` | Medium | `LOW` | `FEAT-PLATFORM-003` | Medium | Low | Evaluate post-pilot |

---

## 3. Rationale for Deferrals & Exclusions

- **Android Native App & APK Distribution (`DEFERRED`):** Deferred from Release `1.0` to focus initial engineering capacity on the Public Website and Admin & Moderation Portal (`PROPOSED` roadmap amendment pending owner sign-off).
- **Embedded Maps & Distance/ETA (`WONT_HAVE_NOW`):** Replaced by external Google Maps direction handoffs to avoid map-tile complexity, GPS permission friction, and fabricated distances/ETAs.
- **Medicine MRP & Pharmacy Selling Prices (`1.5`):** DGDA MRP reference (`FEAT-PHARM-002`) and pharmacy selling prices (`FEAT-PHARM-003`) add high catalog/moderation volume; deferring to `1.5` keeps Release `1.0` focused on core directories and diagnostic prices.
- **AI Navigation & Voice Search (`2.0`):** Requires strict non-diagnostic guardrails and proven core data quality before introducing AI complexity.
- **Appointment Booking, Blood Sales & Live Queues (`OUT_OF_SCOPE`):** Outside Arogdisha's civic navigation mission; blood banks publish transfusion services and service fees only, never blood sales.
