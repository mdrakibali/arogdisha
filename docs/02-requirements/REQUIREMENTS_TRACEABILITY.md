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
| `PROB-007`, `PROB-008` | `SRC-001` | Map/list + optional GPS | `PR-005` | `FEAT-MAP-001`, `FEAT-MAP-002` | `FR-012` | `US-004` | `NFR-013` | `AC-017`, `AC-018` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-001`, `PROB-014` | `SRC-005` | Unified BN/EN search | `PR-006` | `FEAT-SEARCH-001` | `FR-013` | `US-007` | `BR-001` | `AC-019`, `AC-020` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-010` | `SRC-003` | Emergency contacts & 16263/999 | `PR-007` | `FEAT-ASSIST-001` | `FR-014` | `US-006` | `BR-001` | `AC-021` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-012` | `SRC-003`, `SRC-004` | Visitor guides & GRS links | `PR-007` | `FEAT-ASSIST-002` | `FR-015` | `US-006` | `BR-001` | `AC-022` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-011`, `PROB-013` | Hypothesis | Public correction submission | `PR-008` | `FEAT-COMM-001` | `FR-016`, `FR-017` | `US-010` | `BR-002`, `BR-005`, `BR-021`–`BR-025` | `AC-023`–`AC-025` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-012` | `SRC-003`, `SRC-004` | Confidential safety intake | `PR-008` | `FEAT-COMM-003` | `FR-018` | `US-011` | `BR-022`, `BR-023` | `AC-026` | `1.5` | `PENDING_LEGAL_AND_FIELD` |
| Operational | Governance | Admin auth, RBAC, CRUD, moderation | `PR-009` | `FEAT-ADMIN-001`–`003` | `FR-019`–`FR-021` | `US-012`, `US-013` | `BR-006`, `BR-007`, `BR-024`, `BR-026`–`BR-029` | `AC-027`–`AC-031` | `1.0` | `APPROVED_POLICY` |
| `PROB-014`, `PROB-015`, `PROB-017` | `SRC-005` | Accessible Bengali UI & states | `PR-010` | `FEAT-PLATFORM-001` | `FR-022` | `US-007` | `NFR-006`–`NFR-009` | `AC-032`, `AC-033` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-016`, `PROB-013` | `SRC-005` | Offline Android cache & stale badge | `PR-010` | `FEAT-PLATFORM-002` | `FR-023`, `FR-024` | `US-008` | `BR-007` | `AC-034`, `AC-035` | `1.0` | `PENDING_FIELD_VALIDATION` |
| `PROB-016` | `SRC-005` | Signed APK download & checksum | `PR-010` | `FEAT-PLATFORM-003` | `FR-025` | `US-009` | `NFR-012` | `AC-036` | `1.0` | `PENDING_FIELD_VALIDATION` |

---

## 2. Traceability Audit Results

- **Orphan Requirements:** 0 — every `FR-001`–`FR-025` maps to a `FEAT-*` and `AC-*`.
- **Duplicate / Conflicting Requirements:** 0 detected.
- **`MUST_HAVE` Acceptance Criteria Coverage:** 100% — all `MUST_HAVE` features and `FR-*` have explicit `AC-*` items.
- **Unaddressed / Partially Addressed Problems:** `PROB-003` (broker dependency) and `PROB-012` (harassment/unsafe reporting) are partially addressed by transparency and official channel signposting (`16263`/`GRS`); physical hospital security and enforcement remain outside software control (consistent with Phase 01 classification).
- **Deferred / Out-of-Scope Features:** `FEAT-SEARCH-002`, `FEAT-PHARM-002`, `FEAT-PHARM-003`, `FEAT-COMM-002`, `FEAT-COMM-003`, `FEAT-ADMIN-004`, `FEAT-PLATFORM-004` (`1.5`), and `FEAT-SEARCH-003`, `FEAT-ADMIN-005` (`2.0`) are intentionally deferred with rationale in [MVP_SCOPE.md](./MVP_SCOPE.md).
