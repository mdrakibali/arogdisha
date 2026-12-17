# Requirements Traceability Matrix — Arogdisha

- **Document Status:** `IN_REVIEW` (Phase 02)

## 1. End-to-End Traceability Matrix

| Problem ID | Evidence (`SRC-*`) | User Need | Product Req (`PR-*`) | Feature ID (`FEAT-*`) | Functional Req (`FR-*`) | User Story (`US-*`) | Business Rules (`BR-*`) | Acceptance Criteria (`AC-*`) | Release | Validation Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `PROB-001` | `SRC-001` | Unified facility directory | `PR-001` | `FEAT-HOSP-001` | `FR-001` | `US-001` | `BR-001`, `BR-002`, `BR-003` | `AC-001`, `AC-002` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-002`, `PROB-017` | `SRC-007` | Plain-Bengali hospital wayfinding | `PR-001` | `FEAT-HOSP-002` | `FR-002` | `US-001` | `BR-004` | `AC-003`, `AC-004` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-004` | `SRC-007` | Official hospital fee clarity | `PR-001` | `FEAT-HOSP-003` | `FR-003` | `US-001` | `BR-003`, `BR-004` | `AC-005` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-005` | `SRC-001` | Doctor profiles & affiliations | `PR-002` | `FEAT-DOC-001` | `FR-004` | `US-002` | `BR-001` | `AC-006` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-005`, `PROB-013` | `SRC-001` | Last-known schedules + dates | `PR-002` | `FEAT-DOC-002` | `FR-005` | `US-002` | `BR-014`–`BR-017` | `AC-007`, `AC-008` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-005`, `PROB-011` | `SRC-001` | Filter & schedule correction | `PR-002` | `FEAT-DOC-003` | `FR-006` | `US-002` | `BR-005` | `AC-009` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-007` | `SRC-001` | Diagnostic center discovery | `PR-003` | `FEAT-DIAG-001` | `FR-007` | `US-003` | `BR-003`, `BR-004` | `AC-010` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-006`, `PROB-017` | `SRC-006` | Standardized test catalog | `PR-003` | `FEAT-DIAG-002` | `FR-008` | `US-003` | `BR-009` | `AC-011` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-003`, `PROB-006` | `SRC-006`, `SRC-007` | Neutral test price comparison | `PR-003` | `FEAT-DIAG-003` | `FR-009` | `US-003` | `BR-008`–`BR-013` | `AC-012`–`AC-014` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-008` | Hypothesis | Pharmacy locations & hours | `PR-004` | `FEAT-PHARM-001` | `FR-010` | `US-004` | `BR-001`, `BR-004` | `AC-015` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-009` | `SRC-002` | Official medicine MRP lookup | `PR-004` | `FEAT-PHARM-002`, `FEAT-PHARM-003` | `FR-011` | `US-005` | `BR-018`–`BR-020` | `AC-016` | `1.5` | `PENDING_FIELD_VALIDATION` |
| `PROB-007`, `PROB-008` | `SRC-001` | External Google Maps directions & upazila filter | `PR-005` | `FEAT-MAP-002` | `FR-012` | `US-004` | `BR-037`, `NFR-013` | `AC-017`, `AC-018` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-001`, `PROB-010` | Desk | Blood bank services & fees (no sales) | `PR-011` | `FEAT-BLOOD-001` | `FR-026` | `US-014` | `BR-030` | `AC-037`, `AC-038` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-010` | `SRC-003` | Ambulance directory & contacts | `PR-012` | `FEAT-AMB-001` | `FR-027` | `US-014` | `BR-001`, `BR-004` | `AC-039` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-001`, `PROB-014` | `SRC-005` | Unified BN/EN search | `PR-006` | `FEAT-SEARCH-001` | `FR-013` | `US-007` | `BR-001` | `AC-019`, `AC-020` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-010` | `SRC-003` | Emergency contacts & 16263/999 | `PR-007` | `FEAT-ASSIST-001` | `FR-014` | `US-006` | `BR-001` | `AC-021` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-012` | `SRC-003`, `SRC-004` | Visitor guides & GRS links | `PR-007` | `FEAT-ASSIST-002` | `FR-015` | `US-006` | `BR-001` | `AC-022` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-011`, `PROB-013` | Hypothesis | Google-auth contributions & tracking | `PR-008` | `FEAT-COMM-001`, `FEAT-COMM-002` | `FR-016`, `FR-017`, `FR-028`, `FR-029` | `US-010` | `BR-002`, `BR-005`, `BR-021`–`025`, `BR-032`–`034` | `AC-023`–`025`, `AC-040`–`042` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-011`, `PROB-012` | Hypothesis | Approved-only ratings & reviews | `PR-013` | `FEAT-REV-001` | `FR-030` | `US-015` | `BR-035`, `BR-036` | `AC-043`, `AC-044` | `1.0` | `APPROVED_POLICY` |
| `PROB-012` | `SRC-003`, `SRC-004` | Separate restricted complaint intake | `PR-008`, `PR-013` | `FEAT-COMM-003` | `FR-018` | `US-011` | `BR-022`, `BR-023`, `BR-036` | `AC-026`, `AC-044` | `1.0` | `PENDING_LEGAL_AND_FIELD` |
| Operational | Governance | Admin auth, RBAC, delegation, queues, audit | `PR-009` | `FEAT-ADMIN-001`–`003`, `FEAT-ADMIN-006` | `FR-019`–`FR-021`, `FR-031` | `US-012`, `US-013` | `BR-006`, `BR-007`, `BR-024`, `BR-026`–`029`, `BR-036` | `AC-027`–`031`, `AC-044`–`046` | `1.0` | `APPROVED_POLICY` |
| `PROB-014`, `PROB-015`, `PROB-017` | `SRC-005` | Accessible Bengali Web/Admin UI & states | `PR-010` | `FEAT-PLATFORM-001` | `FR-022`, `FR-024` | `US-007` | `NFR-006`–`NFR-009` | `AC-032`, `AC-033`, `AC-035` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-016`, `PROB-013` | `SRC-005` | *(DEFERRED)* Offline Android cache | `PR-010` | `FEAT-PLATFORM-002` | `FR-023` | `US-008` | `BR-007` | `AC-034`, `AC-035` | `1.5+` | `DEFERRED` |
| `PROB-016` | `SRC-005` | *(DEFERRED)* Signed APK download | `PR-010` | `FEAT-PLATFORM-003` | `FR-025` | `US-009` | `NFR-012` | `AC-036` | `1.5+` | `DEFERRED` |

---

## 2. Traceability Audit Results

- **Orphan Requirements:** 0 — every `FR-001`–`FR-031` maps to a `FEAT-*` and `AC-*`.
- **Duplicate / Conflicting Requirements:** 0 detected after Phase 02–03 reconciliation.
- **`MUST_HAVE` Acceptance Criteria Coverage:** 100% — all `MUST_HAVE` features and `FR-*` have explicit `AC-*` items.
- **Unaddressed / Partially Addressed Problems:** `PROB-003` (broker dependency) and `PROB-012` (harassment/unsafe reporting) are partially addressed by transparency and official channel signposting (`16263`/`GRS`); physical hospital security and enforcement remain outside software control (consistent with Phase 01 classification).
- **Deferred / Superseded Features:** `FEAT-MAP-001` (superseded by `FEAT-MAP-002`), `FEAT-PLATFORM-002` & `FEAT-PLATFORM-003` (`DEFERRED` with Android), `FEAT-SEARCH-002`, `FEAT-PHARM-002`, `FEAT-PHARM-003`, `FEAT-ADMIN-004`, `FEAT-PLATFORM-004` (`1.5+`), and `FEAT-SEARCH-003`, `FEAT-ADMIN-005` (`2.0`).
