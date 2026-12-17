# Product Success Metrics — Arogdisha

- **Document Status:** `IN_REVIEW` (Phase 02 — Provisional Targets)
- **Integrity Note:** No baseline measurements or achieved targets are claimed. Analytics must never collect patient medical records, diagnoses, or unnecessary PII.

| Metric ID | Category | Purpose | Definition & Measurement Method | Data Source | Provisional Target | Privacy Implications | Validation Phase |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `MET-001` | **User Value** | Successful info discovery | % of test tasks where user finds target hospital dept, schedule, or test price | Usability testing | ≥ 80% task success | No PII in test logs | Phase 07, 10 |
| `MET-002` | **User Value** | Time to find info | Median seconds to locate emergency number or test price | Usability timing | ≤ 45s for core lookups | Local/anonymized timing only | Phase 07, 10 |
| `MET-003` | **User Value** | Perceived usefulness | Post-task citizen usefulness rating | Anonymized UAT survey | Positive majority | Anonymous responses | Phase 07, 10 |
| `MET-004` | **Transparency** | Sourced info coverage | % of published price/schedule records with valid source + `last_verified_at` | Admin DB audit | 100% of published records | None (public metadata) | Phase 09, 11 |
| `MET-005` | **Transparency** | Freshness rate | % of time-sensitive records within freshness window | Admin freshness check | ≥ 85% non-stale at pilot | None | Phase 11, 12 |
| `MET-006` | **Transparency** | Correction effectiveness | % of valid user corrections resolved into verified updates | Moderation logs | Tracked post-launch | Strip reporter PII | Phase 11, 12 |
| `MET-007` | **Accessibility** | Elderly & Bengali comprehension | Task completion & comprehension by elderly/low-literacy participants | Phase 07/10 usability | ≥ 75% assisted/direct success | Anonymous participant codes | Phase 07, 10 |
| `MET-008` | **Accessibility** | Automated a11y compliance | Critical/serious WCAG 2.2 AA violations on Web/Admin | axe / Lighthouse / manual | 0 critical/serious issues | None | Phase 10 |
| `MET-009` | **Operational** | Moderation turnaround | Median time from submission to `APPROVED`/`REJECTED` | Admin audit timestamps | ≤ 72 hours (pilot target) | Moderator ID internal only | Phase 11, 12 |
| `MET-010` | **Operational** | Duplicate / stale rate | % of active records flagged duplicate or overdue | Admin portal audit | < 5% duplicates | None | Phase 11, 12 |
| `MET-011` | **Technical** | Reliability & error rate | 5xx error rate & Web/Admin availability *(Android crash-free deferred)* | Edge telemetry | < 1% API 5xx | No IP/user tracking in logs | Phase 10, 11 |
| `MET-012` | **Technical** | Performance & security | Web LCP (`NFR-001`), API p95 (`NFR-002`), open critical vulns | Playwright / CI / audit | 0 critical vulns; targets met | None | Phase 10 |
| `MET-013` | **Trust & Safety** | Review & complaint separation | % of approved reviews vs. complaints routed correctly without PII leaks | Moderation & audit logs | 100% separation; 0 PII leaks | Strict complaint privacy | Phase 10, 11 |
