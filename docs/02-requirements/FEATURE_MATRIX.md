# Feature Matrix — Arogdisha

- **Document Status:** `IN_REVIEW` (Phase 02)
- **Scope Note:** Intentional platform differences are preserved below (e.g., APK distribution on Public Web only; native SQLite offline storage on Android; moderation/CRUD on Admin Portal). Final screens and routes are deferred to Phase 03.

| Feature ID | Module | Feature Name | Target Platform(s) | Target Release | Priority | Auth Req. | Required Role(s) | Offline Behavior | Dependencies | Verification Req. | Research Confidence | Acceptance Criteria Refs |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `FEAT-HOSP-001` | `MOD-01` | Hospital Directory & Profile | Web, Android | `1.0` | `MUST_HAVE` | No | Guest | Cached on Android | `FEAT-ADMIN-002` | Moderator approved | `MODERATE` | `AC-001`, `AC-002` |
| `FEAT-HOSP-002` | `MOD-01` | Departments, OPD Hours & Wayfinding Guide | Web, Android | `1.0` | `MUST_HAVE` | No | Guest | Cached on Android | `FEAT-HOSP-001` | Field/Moderator verified | `LOW` | `AC-003`, `AC-004` |
| `FEAT-HOSP-003` | `MOD-01` | Published Official Hospital Fee Schedule | Web, Android | `1.0` | `SHOULD_HAVE` | No | Guest | Cached on Android | `FEAT-HOSP-001` | Source + date | `LOW` | `AC-005` |
| `FEAT-DOC-001` | `MOD-02` | Doctor Directory & Affiliations | Web, Android | `1.0` | `MUST_HAVE` | No | Guest | Cached on Android | `FEAT-ADMIN-002` | Moderator approved | `LOW` | `AC-006` |
| `FEAT-DOC-002` | `MOD-02` | Published Consultation Schedules & Dates | Web, Android | `1.0` | `MUST_HAVE` | No | Guest | Cached + stale badge | `FEAT-DOC-001` | Verification date req. | `LOW` | `AC-007`, `AC-008` |
| `FEAT-DOC-003` | `MOD-02` | Doctor Filtering & Schedule Correction | Web, Android | `1.0` | `SHOULD_HAVE` | No | Guest | Filter works offline; submit online | `FEAT-DOC-002`, `FEAT-COMM-001` | Moderator review | `LOW` | `AC-009` |
| `FEAT-DIAG-001` | `MOD-03` | Diagnostic Center Directory | Web, Android | `1.0` | `MUST_HAVE` | No | Guest | Cached on Android | `FEAT-ADMIN-002` | Moderator approved | `MODERATE` | `AC-010` |
| `FEAT-DIAG-002` | `MOD-03` | Standardized Medical Test Catalog | Web, Android | `1.0` | `MUST_HAVE` | No | Guest | Cached on Android | `FEAT-ADMIN-002` | Standardized naming | `LOW` | `AC-011` |
| `FEAT-DIAG-003` | `MOD-03` | Diagnostic Test Price Comparison | Web, Android | `1.0` | `MUST_HAVE` | No | Guest | Cached + stale badge | `FEAT-DIAG-001`, `FEAT-DIAG-002` | Source + date + unit | `LOW` | `AC-012`, `AC-013`, `AC-014` |
| `FEAT-PHARM-001` | `MOD-04` | Pharmacy Directory & Hours | Web, Android | `1.0` | `MUST_HAVE` | No | Guest | Cached on Android | `FEAT-ADMIN-002` | Moderator approved | `LOW` | `AC-015` |
| `FEAT-PHARM-002` | `MOD-04` | DGDA Medicine Directory & MRP Reference | Web, Android | `1.5` | `SHOULD_HAVE` | No | Guest | Cached subset | `FEAT-ADMIN-002` | DGDA source | `MODERATE` | `AC-016` |
| `FEAT-PHARM-003` | `MOD-04` | Pharmacy Selling Price Comparison | Web, Android | `1.5` | `COULD_HAVE` | No | Guest | Online / cached | `FEAT-PHARM-001`, `FEAT-PHARM-002` | Distinguish from MRP | `LOW` | `AC-016` |
| `FEAT-MAP-001` | `MOD-05` | Map & List View Discovery | Web, Android | `1.0` | `MUST_HAVE` | No | Guest | List fallback offline | Core directories | Validated coords | `MODERATE` | `AC-017` |
| `FEAT-MAP-002` | `MOD-05` | Optional GPS, Nearby Filter & Direction Links | Web, Android | `1.0` | `MUST_HAVE` | No | Guest | Manual area fallback | `FEAT-MAP-001` | Optional permission | `MODERATE` | `AC-018` |
| `FEAT-SEARCH-001` | `MOD-06` | Global Bengali/English Search & Empty States | Web, Android | `1.0` | `MUST_HAVE` | No | Guest | Local search on Android | Core directories | N/A | `MODERATE` | `AC-019`, `AC-020` |
| `FEAT-SEARCH-002` | `MOD-06` | Transliteration, Variants & Recent Searches | Web, Android | `1.5` | `SHOULD_HAVE` | No | Guest | Local storage | `FEAT-SEARCH-001` | N/A | `LOW` | `AC-020` |
| `FEAT-SEARCH-003` | `MOD-06` | AI Info Navigation & Bengali Voice Search | Web, Android | `2.0` | `WONT_HAVE_NOW` | No | Guest | Online required | `FEAT-SEARCH-002` | Non-diagnostic audit | `LOW` | Deferred to R2.0 |
| `FEAT-ASSIST-001` | `MOD-07` | Emergency Contact Directory (`16263`, `999`, Local) | Web, Android | `1.0` | `MUST_HAVE` | No | Guest | Always cached offline | `FEAT-ADMIN-002` | Active check | `MODERATE` | `AC-021` |
| `FEAT-ASSIST-002` | `MOD-07` | Visitor Guides & GRS Complaint References | Web, Android | `1.0` | `SHOULD_HAVE` | No | Guest | Cached on Android | `FEAT-ASSIST-001` | Official link check | `MODERATE` | `AC-022` |
| `FEAT-COMM-001` | `MOD-08` | Report Incorrect Info / Correction Request | Web, Android | `1.0` | `MUST_HAVE` | No (Turnstile) | Guest / Contributor | Online required (clear msg offline) | `FEAT-ADMIN-003` | Human moderation | `LOW` | `AC-023`, `AC-024`, `AC-025` |
| `FEAT-COMM-002` | `MOD-08` | Suggest New Entity & Track Status | Web, Android | `1.5` | `SHOULD_HAVE` | Optional | Contributor | Online required | `FEAT-COMM-001` | Human moderation | `LOW` | `AC-025` |
| `FEAT-COMM-003` | `MOD-08` | Confidential Safety/Harassment Intake | Web, Android | `1.5` | `COULD_HAVE` | Optional | Guest / Contributor | Online required | Legal review + `FEAT-ADMIN-003` | Strictly non-public | `LOW` | `AC-026` |
| `FEAT-ADMIN-001` | `MOD-09` | Admin Authentication, RBAC & Audit Logs | Admin Portal | `1.0` | `MUST_HAVE` | Yes | Moderator, Admin, Super Admin | Online only | Auth PoC | RBAC + audit | `MODERATE` | `AC-027`, `AC-028` |
| `FEAT-ADMIN-002` | `MOD-09` | Core Entity CRUD & Publication Management | Admin Portal | `1.0` | `MUST_HAVE` | Yes | Moderator, Admin | Online only | `FEAT-ADMIN-001` | Audit logged | `MODERATE` | `AC-029` |
| `FEAT-ADMIN-003` | `MOD-09` | Human Moderation & Verification Queue | Admin Portal | `1.0` | `MUST_HAVE` | Yes | Moderator, Admin | Online only | `FEAT-ADMIN-001`, `FEAT-COMM-001` | Decision + reason logged | `MODERATE` | `AC-030`, `AC-031` |
| `FEAT-ADMIN-004` | `MOD-09` | Freshness Monitoring, Duplicates & Archival | Admin Portal | `1.5` | `SHOULD_HAVE` | Yes | Moderator, Admin | Online only | `FEAT-ADMIN-002` | Audit logged | `LOW` | `AC-031` |
| `FEAT-ADMIN-005` | `MOD-09` | Assisted Moderation & Privacy-Safe Analytics | Admin Portal | `2.0` | `WONT_HAVE_NOW` | Yes | Admin, Super Admin | Online only | `FEAT-ADMIN-004` | Privacy audit | `LOW` | Deferred to R2.0 |
| `FEAT-PLATFORM-001` | `MOD-10` | Bengali-First Accessible UI & State Handling | Web, Android, Admin | `1.0` | `MUST_HAVE` | No | All | Graceful offline/error UI | Phase 03 Design | A11y review | `MODERATE` | `AC-032`, `AC-033` |
| `FEAT-PLATFORM-002` | `MOD-10` | Android Native Offline SQLite Cache | Android | `1.0` | `MUST_HAVE` | No | Guest | Core offline store | `FEAT-PLATFORM-001` | Stale-data badge | `MODERATE` | `AC-034`, `AC-035` |
| `FEAT-PLATFORM-003` | `MOD-10` | Official Signed APK Download & Checksum Page | Public Web | `1.0` | `MUST_HAVE` | No | Guest | Web online | Key custody + R2 | SHA-256 + signed | `LOW` | `AC-036` |
| `FEAT-PLATFORM-004` | `MOD-10` | In-App APK Update Notice & Web PWA | Web, Android | `1.5` | `COULD_HAVE` | No | Guest | PWA partial offline | `FEAT-PLATFORM-003` | Signed release check | `LOW` | `AC-036` |
