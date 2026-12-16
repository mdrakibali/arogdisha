# Requirements-Level Risk Register — Arogdisha

- **Document Status:** `IN_REVIEW` (Phase 02)
- **Reference Note:** Extends Phase 01 [Discovery Risk Register](../01-discovery/RISK_REGISTER.md) without duplicating or renumbering `RISK-001`–`RISK-019`. Preserves the **mandatory Phase 07 field & usability validation checkpoint** prior to Phase 08 and Phase 11.

| Req Risk ID | Description | Impact | Evidence Confidence | Related Reqs | Phase 01 Risk Refs | Proposed Mitigation | Validation Req. | Owner | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `REQ-RISK-001` | **Incorrect assumptions** from deferred field research | High (rework) | `MODERATE` | `FR-001`–`FR-025` | `RISK-019` | Keep mock/contract layers decoupled; enforce Phase 07 checkpoint | Phase 07 field validation | PM | `OPEN` |
| `REQ-RISK-002` | **Excessive MVP scope** overwhelming small team | High | `MODERATE` | `MVP_SCOPE.md` | `RISK-011`, `RISK-012` | Defer medicine MRP (`1.5`), confidential intake (`1.5`), AI (`2.0`) | Owner MVP sign-off | PM | `OPEN` |
| `REQ-RISK-003` | **Unvalidated user needs** (low priority features built first) | Medium–High | `LOW` | `US-001`–`US-010` | `RISK-013` | Prioritize core hospital, schedule, diagnostic, emergency flows first | Phase 07 prototype test | UX / PM | `OPEN` |
| `REQ-RISK-004` | **Frontend-to-backend contract mismatch** | Medium–High | `MODERATE` | `NFR-019` | — | Shared Zod contracts in Phase 04 + OpenAPI alignment in Phase 08 | Contract tests (Phase 04/09) | Architect | `OPEN` |
| `REQ-RISK-005` | **Insufficient data availability** for ठाकुरগাঁও (Thakurgaon) tests/schedules | High | `LOW` | `FR-005`, `FR-009` | `RISK-002`, `RISK-003` | Explicit "Unavailable" UI (`BR-004`); never block app on missing fields | Phase 07/11 data audit | PM / Ops | `OPEN` |
| `REQ-RISK-006` | **Unreliable doctor schedules** causing wasted rural trips | High | `MODERATE` | `FR-005`, `BR-017` | `RISK-002` | `last_verified_at`, staleness warning, explicit non-guarantee notice | Phase 07 usability check | UX / Ops | `OPEN` |
| `REQ-RISK-007` | **Incorrect test comparisons** (mixing different lab methods) | Medium–High | `LOW` | `FR-008`, `FR-009` | `RISK-001`, `RISK-010` | Distinguish test methods (`BR-009`) and units (`BR-008`) | Catalog review | Moderator | `OPEN` |
| `REQ-RISK-008` | **Misleading medicine price comparisons** (MRP vs. retail) | Medium | `MODERATE` | `FR-011`, `BR-018` | `RISK-001` | Deferred to R1.5; separate DGDA MRP vs. selling price (`BR-018`) | R1.5 design review | PM | `OPEN` |
| `REQ-RISK-009` | **Moderation workload** exceeding team capacity | High | `LOW` | `FR-016`, `FR-021` | `RISK-011` | Structured correction fields, Turnstile, rate limits | Pilot queue metrics | Ops / PM | `OPEN` |
| `REQ-RISK-010` | **Privacy violations** via accidental PII in submissions | High | `MODERATE` | `FR-016`, `NFR-013` | `RISK-006` | UI warnings, no medical/NID fields, moderator PII redaction | Privacy audit (Phase 10) | Security | `OPEN` |
| `REQ-RISK-011` | **Unsafe complaint reporting** causing retaliation or defamation | High | `MODERATE` | `FR-018`, `BR-023` | `RISK-005`, `RISK-007` | Defer `FEAT-COMM-003` to R1.5 pending legal review; signpost 16263/GRS | Legal review (pre-R1.5) | Legal / PM | `OPEN` |
| `REQ-RISK-012` | **APK distribution trust** (users hesitant to sideload) | Medium–High | `LOW` | `FR-025`, `NFR-012` | `RISK-015` | Independently usable Website, SHA-256 checksum, signed APK, Bengali guide | Phase 07 sideload test | PM / Arch | `OPEN` |
| `REQ-RISK-013` | **Low digital literacy** excluding rural/elderly users | High | `MODERATE` | `FR-022`, `NFR-008` | `RISK-014` | Plain Bengali, icons, large text, caregiver-friendly sharing | Phase 07 usability test | UX | `OPEN` |
| `REQ-RISK-014` | **Offline stale-data exposure** on Android SQLite cache | Medium–High | `MODERATE` | `FR-023`, `FR-024` | `RISK-001` | Prominent offline & stale-date banners (`AC-035`) | Phase 06/10 offline test | Mobile | `OPEN` |
| `REQ-RISK-015` | **Technology compatibility** (ViNext / Expo / Hyperdrive) | Medium | `LOW` | `NFR-021`, `NFR-023` | `RISK-016` | Phase 04 PoCs with Next.js + OpenNext fallback | Phase 04 PoC ADRs | Architect | `OPEN` |
| `REQ-RISK-016` | **Accessibility failures** (Bengali font rendering / WCAG gaps) | Medium–High | `MODERATE` | `NFR-006`–`NFR-008` | `RISK-014` | WCAG 2.2 AA target, device font testing, screen-reader checks | Phase 10 a11y audit | QA / UX | `OPEN` |
| `REQ-RISK-017` | **Operational sustainability** of manual verification | High | `LOW` | `FR-020`, `BR-007` | `RISK-018` | Lean Thakurgaon MVP scope; freshness queues in R1.5 | Pilot review (Phase 11) | Owner | `OPEN` |
