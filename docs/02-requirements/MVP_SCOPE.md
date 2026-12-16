# MVP Scope & Release Planning — Arogdisha

- **Document Status:** `IN_REVIEW` (Proposed MVP Scope — Requires Project Owner Approval)
- **Prioritization Framework:** MoSCoW (`MUST_HAVE`, `SHOULD_HAVE`, `COULD_HAVE`, `WONT_HAVE_NOW`)

---

## 1. Release Strategy Overview

- **Release 1.0 — Initial MVP (Thakurgaon Pilot):** Minimum useful, human-verified healthcare navigation and price transparency experience maintainable by a small team.
- **Release 1.5 — Community & Accessibility Expansion:** Expanded medicine catalog, advanced search/transliteration, full community contribution tracking, PWA/update notifications, and freshness automation helpers.
- **Release 2.0 — Intelligent & Multi-District Platform:** Multi-district expansion, Bengali voice/AI-assisted informational navigation (strictly non-diagnostic), assisted duplicate/moderation tools, and privacy-safe operational analytics.

---

## 2. Feature Scope & MoSCoW Classification

| Feature ID | Module | Description | Priority | Target Release | User Value | Evidence Confidence | Dependencies | Complexity | Safety / Ops Burden | Field Validation Req. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `FEAT-HOSP-001` | `MOD-01` | Hospital directory & facility profile | `MUST_HAVE` | `1.0` | High | `MODERATE` (`SRC-001`) | `FEAT-ADMIN-002` | Low | Low | Confirm needed fields |
| `FEAT-HOSP-002` | `MOD-01` | Departments, OPD hours & counter/floor wayfinding guide | `MUST_HAVE` | `1.0` | High | `LOW` | `FEAT-HOSP-001` | Medium | Medium (field mapping) | Observe OPD flow (Phase 07) |
| `FEAT-HOSP-003` | `MOD-01` | Published official hospital fee schedule | `SHOULD_HAVE` | `1.0` | Medium–High | `LOW` | `FEAT-HOSP-001` | Low | Low–Medium | Verify posted fee boards |
| `FEAT-DOC-001` | `MOD-02` | Doctor directory, specializations & affiliations | `MUST_HAVE` | `1.0` | High | `LOW` | `FEAT-ADMIN-002` | Low–Medium | Medium | Verify public info sources |
| `FEAT-DOC-002` | `MOD-02` | Last-known published consultation schedules & dates | `MUST_HAVE` | `1.0` | High | `LOW` | `FEAT-DOC-001` | Medium | High (staleness risk) | Audit schedule volatility |
| `FEAT-DOC-003` | `MOD-02` | Doctor filtering & schedule correction request | `SHOULD_HAVE` | `1.0` | Medium | `LOW` | `FEAT-DOC-002`, `FEAT-COMM-001` | Low | Medium | Test filter usefulness |
| `FEAT-DIAG-001` | `MOD-03` | Diagnostic center directory & registration metadata | `MUST_HAVE` | `1.0` | High | `MODERATE` (`SRC-001`) | `FEAT-ADMIN-002` | Low | Medium | Confirm center metadata |
| `FEAT-DIAG-002` | `MOD-03` | Standardized medical test catalog & search | `MUST_HAVE` | `1.0` | High | `LOW` | `FEAT-ADMIN-002` | Medium | Medium | Validate Bengali test names |
| `FEAT-DIAG-003` | `MOD-03` | Diagnostic test price comparison with source & date | `MUST_HAVE` | `1.0` | High | `LOW` (`SRC-006`, `SRC-007`) | `FEAT-DIAG-001`, `FEAT-DIAG-002` | Medium | High (rate-card checks) | Test price-card access |
| `FEAT-PHARM-001` | `MOD-04` | Pharmacy directory, opening hours & location | `MUST_HAVE` | `1.0` | High | `LOW` | `FEAT-ADMIN-002` | Low | Medium | Verify night-hour accuracy |
| `FEAT-PHARM-002` | `MOD-04` | DGDA-linked medicine directory & official MRP reference | `SHOULD_HAVE` | `1.5` | Medium–High | `MODERATE` (`SRC-002`) | `FEAT-ADMIN-002` | Medium | Medium (no Rx advice) | Test MRP lookup comprehension |
| `FEAT-PHARM-003` | `MOD-04` | Pharmacy-reported selling price comparison | `COULD_HAVE` | `1.5` | Medium | `LOW` | `FEAT-PHARM-001`, `FEAT-PHARM-002` | Medium | High (price disputes) | Check pharmacy participation |
| `FEAT-MAP-001` | `MOD-05` | Map & list view for facilities (MapLibre + OSM) | `MUST_HAVE` | `1.0` | High | `MODERATE` | `FEAT-HOSP-001`, `FEAT-DIAG-001`, `FEAT-PHARM-001` | Medium | Low (ODbL attribution) | Test map comprehension |
| `FEAT-MAP-002` | `MOD-05` | Optional location permission, nearby filter & direction links | `MUST_HAVE` | `1.0` | High | `MODERATE` | `FEAT-MAP-001` | Low–Medium | Low (privacy-safe) | Validate fallback without GPS |
| `FEAT-SEARCH-001` | `MOD-06` | Global Bengali/English search, category results & empty states | `MUST_HAVE` | `1.0` | High | `MODERATE` (`SRC-005`) | Core directories | Medium | Low | Test search query phrasing |
| `FEAT-SEARCH-002` | `MOD-06` | Transliteration, spelling variants & local recent searches | `SHOULD_HAVE` | `1.5` | High | `LOW` | `FEAT-SEARCH-001` | Medium | Low | Collect common misspellings |
| `FEAT-SEARCH-003` | `MOD-06` | AI-assisted info navigation & Bengali voice search | `WONT_HAVE_NOW` | `2.0` | Medium | `LOW` | `FEAT-SEARCH-002` | High | High (non-diagnostic guardrail) | Defer to R2.0 |
| `FEAT-ASSIST-001` | `MOD-07` | Emergency contact directory & public helplines (`16263`, `999`) | `MUST_HAVE` | `1.0` | High | `MODERATE` (`SRC-003`) | `FEAT-ADMIN-002` | Low | Low (safety-critical) | Verify local ambulance numbers |
| `FEAT-ASSIST-002` | `MOD-07` | Visitor guides & official complaint channel references (GRS) | `SHOULD_HAVE` | `1.0` | Medium | `MODERATE` (`SRC-004`) | `FEAT-ASSIST-001` | Low | Low | Check GRS/16263 awareness |
| `FEAT-COMM-001` | `MOD-08` | Report incorrect info / correction request (abuse-protected) | `MUST_HAVE` | `1.0` | High | `LOW` | `FEAT-ADMIN-003` | Medium | High (PII/spam gate) | Test preferred report flow |
| `FEAT-COMM-002` | `MOD-08` | Suggest new facility/update & track submission status | `SHOULD_HAVE` | `1.5` | Medium | `LOW` | `FEAT-COMM-001` | Medium | High (moderation load) | Validate volunteer flow |
| `FEAT-COMM-003` | `MOD-08` | Confidential safety/harassment intake & structured feedback | `COULD_HAVE` | `1.5` | Medium–High | `LOW` | Legal review + `FEAT-ADMIN-003` | Medium | Critical (retaliation/legal) | Legal review + safe UX test |
| `FEAT-ADMIN-001` | `MOD-09` | Admin authentication, RBAC & audit logging | `MUST_HAVE` | `1.0` | High (internal) | `MODERATE` | Auth PoC (Phase 04/08) | Medium | High (security) | Internal review |
| `FEAT-ADMIN-002` | `MOD-09` | Core entity CRUD & publication management | `MUST_HAVE` | `1.0` | High (internal) | `MODERATE` | `FEAT-ADMIN-001` | Medium | Medium | Moderator workflow test |
| `FEAT-ADMIN-003` | `MOD-09` | Human moderation & verification queue | `MUST_HAVE` | `1.0` | High (trust) | `MODERATE` | `FEAT-ADMIN-001`, `FEAT-COMM-001` | Medium | High (SLA/backlog) | Measure review speed (Phase 07) |
| `FEAT-ADMIN-004` | `MOD-09` | Freshness monitoring, duplicate detection & archival | `SHOULD_HAVE` | `1.5` | Medium–High | `LOW` | `FEAT-ADMIN-002` | Medium | Low | Validate staleness rules |
| `FEAT-ADMIN-005` | `MOD-09` | Assisted moderation, multi-district & privacy-safe analytics | `WONT_HAVE_NOW` | `2.0` | Medium | `LOW` | `FEAT-ADMIN-004` | High | Medium | Defer to R2.0 |
| `FEAT-PLATFORM-001` | `MOD-10` | Bengali-first accessible Web & Android UI (explicit states) | `MUST_HAVE` | `1.0` | High | `MODERATE` (`SRC-005`) | Design System (Phase 03) | Medium | Low | Usability test (Phase 07) |
| `FEAT-PLATFORM-002` | `MOD-10` | Android offline SQLite cache for public data & emergency contacts | `MUST_HAVE` | `1.0` | High | `MODERATE` (`SRC-005`) | `FEAT-PLATFORM-001` | Medium–High | Medium (stale indicators) | Test offline corridor usage |
| `FEAT-PLATFORM-003` | `MOD-10` | Official Website signed APK download, SHA-256 & install guide | `MUST_HAVE` | `1.0` | High | `LOW` | R2/Website + Key custody | Low–Medium | High (sideload trust) | Test APK trust (Phase 07) |
| `FEAT-PLATFORM-004` | `MOD-10` | In-app APK update notification & complementary Web PWA | `COULD_HAVE` | `1.5` | Medium | `LOW` | `FEAT-PLATFORM-003` | Medium | Low | Evaluate post-pilot |

---

## 3. Rationale for Deferrals & Exclusions

- **Medicine MRP & Pharmacy Selling Prices (`1.5`):** DGDA MRP reference (`FEAT-PHARM-002`) and pharmacy selling prices (`FEAT-PHARM-003`) add high catalog/moderation volume; deferring to `1.5` keeps Release `1.0` focused on hospital navigation, doctor schedules, diagnostic prices, and pharmacy locations.
- **Confidential Harassment Intake (`1.5`):** Deferred until qualified local legal review and safe confidential intake workflows are finalized (`RISK-005`, `RISK-007`).
- **AI Navigation & Voice Search (`2.0`):** Requires strict non-diagnostic guardrails and proven core data quality before introducing AI complexity.
- **Appointment Booking & Live Queues (`OUT_OF_SCOPE`):** Requires hospital IT integration and commercial workflows outside Arogdisha's civic navigation mission.
