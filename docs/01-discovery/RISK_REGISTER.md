# Discovery Risk Register — Arogdisha

- **Document Status:** Draft (Phase 01 — Milestone A)
- **Note:** Qualitative likelihood and impact bands (`High`, `Medium`, `Low`) are used to avoid false numerical precision.

---

## Safety-Critical Pre-Pilot Risks

The following risks are **safety-critical** and **must** have verified controls before any public pilot launch (Phase 11):
- `RISK-001` (Incorrect healthcare information)
- `RISK-005` (Unverified personal allegations)
- `RISK-006` (Patient privacy exposure)
- `RISK-007` (Contributor retaliation)
- `RISK-013` (Low user adoption / assumption-driven mismatch — heightened by deferring field validation to Phase 07)
- `RISK-019` (Assumption-driven rework risk — requirements and prototypes built prior to field validation)

---

## Risk Register (`RISK-001` – `RISK-018`)

| Risk ID | Description | Category | Potential Impact | Likelihood | Evidence Confidence | Proposed Mitigation | Responsible Role | Validation Requirements | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `RISK-001` | **Incorrect healthcare information** (wrong emergency number, address, or test availability) | Safety / Trust | High (delayed care, harm) | Medium | `MODERATE` | Mandatory human verification, source attribution, `last_verified_at` badge, fast correction flag | Moderator / PM | Test verification SOP in pilot | `OPEN` |
| `RISK-002` | **Outdated doctor schedules** | Operational / Trust | High (wasted rural travel) | High | `MODERATE` | Display baseline schedules with explicit "call/confirm before travel" & staleness warnings | Moderator / UX | Validate schedule change frequency | `OPEN` |
| `RISK-003` | **Outdated diagnostic prices** | Operational / Trust | Medium–High (financial surprise) | High | `LOW` | Price ranges, verification timestamps, expiration queues, monthly/quarterly checks | Moderator | Assess price volatility in field | `OPEN` |
| `RISK-004` | **Fake or malicious submissions** | Security / Integrity | Medium–High | Medium | `LOW` | Cloudflare Turnstile, rate limiting, mandatory human moderation gate (no auto-publish) | Architect / Moderator | Security review in Phase 08–10 | `OPEN` |
| `RISK-005` | **Unverified personal allegations** (defamation / vigilante naming) | Legal / Safety | High (legal liability, harm) | Medium | `MODERATE` | Never publish user allegations against identifiable individuals; route safety reports privately | PM / Legal / Moderator | Qualified local legal review | `OPEN` |
| `RISK-006` | **Patient privacy exposure** (accidental PII, medical slips, NIDs) | Privacy / Security | High (irreversible harm) | Medium | `MODERATE` | Data minimization, UI warnings, moderator redaction, no medical record/NID fields | Security / PM | Privacy audit & redaction SOP | `OPEN` |
| `RISK-007` | **Contributor retaliation** (from brokers or bad actors) | Safety | High (physical/social harm) | Low–Medium | `LOW` | Never expose contributor/reporter identities publicly; confidential internal intake | PM / Moderator | Review anonymity design | `OPEN` |
| `RISK-008` | **Institutional objections** (hospital/clinic pushback) | Governance / Legal | Medium–High | Medium | `LOW` | Clear non-official disclaimer, factual public data only, no internal scraping, legal review | PM / Legal | Legal review & stakeholder comms | `OPEN` |
| `RISK-009` | **Commercial manipulation** (centers gaming rankings or attacking rivals) | Integrity | Medium | Medium | `LOW` | Neutral alphabetical/distance/price sorting, no paid boosts, proof required for price changes | PM / Moderator | Define anti-gaming rules in Phase 02 | `OPEN` |
| `RISK-010` | **Biased service rankings** | Product / Trust | Medium | Low–Medium | `LOW` | Transparent, documented sorting rules; no hidden editorial favoritism | PM / Architect | Audit sorting logic in Phase 04/09 | `OPEN` |
| `RISK-011` | **Insufficient moderator capacity** | Operational | High (stale data, backlog) | High | `LOW` | Narrow Thakurgaon pilot scope, staleness prioritization, realistic volunteer onboarding | PM / Ops | Measure moderation load in pilot | `OPEN` |
| `RISK-012` | **Data maintenance burden** | Operational | High (platform decay) | High | `MODERATE` | Limit MVP data fields to high-value, maintainable attributes | PM | Scope discipline in Phase 02 | `OPEN` |
| `RISK-013` | **Low user adoption** | Product | High | Medium | `LOW` | Validate real needs in Milestone B; distribute via caregivers & local community | PM / UX | Milestone B discovery & UAT | `OPEN` |
| `RISK-014` | **Low digital literacy** | Accessibility | High (excludes rural/elderly) | High | `MODERATE` (`SRC-005`) | Plain-Bengali UI, icons, large text, caregiver-friendly sharing | UX Researcher | Usability testing in Phase 03 | `OPEN` |
| `RISK-015` | **Android sideloading trust concerns** (APK outside Play Store) | Distribution | Medium–High | Medium–High | `LOW` | Independently usable Website, SHA-256 checksums, clear Bengali install guide, signed APK | Architect / PM | Test APK willingness in Milestone B | `OPEN` |
| `RISK-016` | **Framework compatibility** (ViNext / Expo / MapLibre / Hyperdrive) | Technical | Medium | Medium | `LOW` | Phase 04 compatibility PoCs; Next.js + OpenNext fallback ready | Architect | Phase 04 PoC & ADRs | `OPEN` |
| `RISK-017` | **Vendor dependency** (Cloudflare / Neon pricing or limits) | Technical / Cost | Medium | Low–Medium | `MODERATE` | Standard PostgreSQL + Drizzle ORM + REST/OpenAPI for portability | Architect | Architecture review in Phase 08 | `OPEN` |
| `RISK-018` | **Financial sustainability** | Economic | High (long-term shutdown) | Medium–High | `LOW` | Lean serverless architecture; explore ethical civic grants/sponsorships without ad bias | Project Owner | Post-pilot sustainability plan | `OPEN` |
| `RISK-019` | **Assumption-driven development & rework** (deferring Phase 01 field validation to Phase 07) | Product / Scope | High (rework of Phase 02–06 flows/specs) | Medium–High | `MODERATE` | Keep frontend modular & mock-driven; label all hypotheses clearly; enforce mandatory Phase 07 field & usability checkpoint before Phase 08 & Phase 11 | PM / Architect | Mandatory Phase 07 validation checkpoint | `OPEN` |
