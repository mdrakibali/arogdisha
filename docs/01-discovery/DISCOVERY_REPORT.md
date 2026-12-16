# Consolidated Discovery Report — Arogdisha

- **Document Status:** `COMPLETED` *(Completed with deferred field validation — Milestone A approved; Milestone B deferred to Phase 07)*
- **Initial Pilot Target:** Thakurgaon, Bangladesh (Thakurgaon 250-bed General Hospital & surrounding ecosystem)

---

## 1. Executive Summary & Readiness Assessment

**Arogdisha (আরোগদিশা)** aims to solve citizen healthcare navigation and pricing transparency challenges in Bangladesh through a Bengali-first, human-verified civic platform.

### Discovery Readiness Split

- **Milestone A — Discovery Foundation (`COMPLETED`):** Project charter, vision, 17 structured problem hypotheses (`PROB-001`–`PROB-017`), stakeholder & audience analysis, provisional personas, 10-stage user journeys, grounded desk research (`SRC-001`–`SRC-007`), competitor analysis, field research plan, Bengali questionnaires, data source catalog, feasibility study, and risk register (`RISK-001`–`RISK-018`) are complete and approved.
- **Milestone B — Field Validation (`NOT_STARTED` — DEFERRED to Phase 07):** By explicit project owner decision (`2026-12-16`), real interviews and on-site observations in Thakurgaon are **deferred** until functional frontend prototypes are available in **Phase 07 — Admin Frontend and Product Validation**. All field-dependent problem hypotheses, personas, and APK sideloading assumptions remain **unvalidated** until then.

### Consequences & Risks of Assumption-Driven Development

- **Rework Risk:** Phase 02 requirements and Phases 03–07 UI/UX flows are assumption-driven and may require revision once real Thakurgaon users test prototypes in Phase 07.
- **APK & Accessibility Uncertainty:** Sideloading willingness (`RISK-015`) and low-literacy comprehension (`RISK-014`) remain unverified until prototype testing.
- **Mandatory Validation Checkpoint:** Detailed backend architecture (**Phase 08**) and production release (**Phase 11**) **must not** proceed without passing the Phase 07 field & usability validation checkpoint.

---

## 2. Key Verified Findings (Desk Research & Competitors)

1. **Hospital Identity (`SRC-001`):** Thakurgaon 250-bed General Hospital is officially registered in the DGHS Facility Registry (ID `10001687`, Sorkarpara, Thakurgaon Sadar), alongside upazila health complexes and registered private facilities—but the registry provides administrative/HRM metadata rather than patient wayfinding or diagnostic prices.
2. **Medicine & Grievance Portals Exist (`SRC-002`, `SRC-003`, `SRC-004`):** DGDA publishes registered medicine/price info; Shastho Batayon (`16263`) and GRS (`grs.gov.bd`) provide official helpline and grievance mechanisms.
3. **Rural Digital Divide (`SRC-005`):** GSMA/BBS 2024–2025 data shows rural smartphone (~26%) and mobile internet (~27%) access lag urban areas (~41% / ~43%), with digital skills/illiteracy (19%–28%) as the largest barrier—strongly supporting Bengali-first, caregiver-friendly, and offline-capable design.
4. **Public Reporting on Local Friction (`SRC-006`, `SRC-007`):** National news and ACC drive reports highlight broker (*dalal*) syndicates and external diagnostic steering as recurring concerns (treated as reported accounts requiring local field context).
5. **Competitor Gap:** MedEx, Shukhee, Jotno, One Health, Arogga, and DocTime focus on medicine reference, telehealth, e-pharmacy, or private chamber serials—leaving a clear civic gap for **public district hospital wayfinding and local diagnostic price comparison**.

---

## 3. Traceability Matrix (Problem → Evidence → User → Opportunity → Validation)

| Problem ID | Desk Evidence | Target User | Preliminary Product Opportunity *(Not Final MVP)* | Milestone B Validation Requirement |
| --- | --- | --- | --- | --- |
| `PROB-001` | `SRC-001`, `SRC-002` | Patients, Caregivers | Unified Bengali local healthcare directory | Confirm current info-seeking channels |
| `PROB-002` | `SRC-007` (media) | Rural & Elderly Patients | Step-by-step Thakurgaon hospital navigation guide | Observe OPD/counter flow & interview visitors |
| `PROB-003` | `SRC-006`, `SRC-007` | Rural, Low-Income | Self-service navigation + transparent price comparison | Neutral questions on navigation help & intermediaries |
| `PROB-005` | `SRC-001` (no schedule) | Out-of-town Patients | Doctor directory with baseline hours & timestamps | Audit schedule posting & change frequency |
| `PROB-006`, `PROB-007` | `SRC-001`, `SRC-006` | Patients, Caregivers | Filterable diagnostic centers & verified price ranges | Check center willingness to share rate cards |
| `PROB-008`, `PROB-009` | `SRC-002` | Patients, Caregivers | Pharmacy map/hours + DGDA MRP reference | Check night pharmacy discovery & price awareness |
| `PROB-010` | `SRC-003` | All Citizens | One-tap offline emergency contact directory | Verify local ambulance/blood bank numbers |
| `PROB-011`, `PROB-012` | `SRC-003`, `SRC-004` | Citizens, Volunteers | Moderated correction flags + private safety signposting | Explore safe reporting trust & 16263/GRS awareness |
| `PROB-014`–`PROB-017` | `SRC-005` | Rural, Elderly, Caregivers | Plain-Bengali accessible UI + Expo SQLite offline cache | Test UI comprehension, data access, APK trust |

---

## 4. Preliminary Capability Candidates *(For Phase 02 Scoping — Not Finalized)*

- **High-Fit Candidates:** Plain-Bengali hospital arrival & department guide, offline emergency contact directory, pharmacy & diagnostic center directory with verification timestamps, DGDA-linked medicine MRP reference, and human-moderated correction requests.
- **Conditional / Higher-Effort Candidates:** Diagnostic test price comparison (depends on rate-card access), doctor baseline schedules (depends on maintenance cadence), direct signed APK distribution (depends on sideloading trust).
- **Defer / Exclude from Initial Pilot:** Live hospital queues, EHR/prescriptions, automated diagnosis, and public user-submitted allegations against individuals.

---

## 5. Recommended Next Steps

1. **Proceed to Phase 02 (`READY`):** Begin assumption-driven Requirements Engineering (PRD, SRS, MVP scope, preliminary domain model) based on desk research and documented assumptions.
2. **Preserve Validation Rigor:** Keep all hypotheses and provisional personas explicitly labeled as unvalidated throughout Phases 02–06.
3. **Execute Deferred Field Validation in Phase 07:** Run Stage 1 interviews and prototype usability tests in Thakurgaon using `docs/01-discovery/field-research/` instruments, populate `FINDINGS_TEMPLATE.md` with sanitized insights, and pass the **mandatory validation checkpoint** before **Phase 08 — Backend System Architecture** and **Phase 11 — Production Release**.
