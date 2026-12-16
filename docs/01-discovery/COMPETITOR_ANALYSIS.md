# Competitor and Alternative Analysis — Arogdisha

- **Document Status:** Draft (Phase 01 — Milestone A)
- **Verification Date:** `2026-12-16`
- **Evidence Status Legend:**
  - `VERIFIED` — Observed in retrieved public product pages, app listings, or official portals on `2026-12-16`.
  - `NOT_VERIFIED` — Could not be independently verified from retrieved summaries (does **not** imply absence).
  - `NOT_APPLICABLE` — Outside the product's stated scope.

---

## 1. Evaluated Platforms & Alternatives

1. **MedEx Bangladesh** (`medex.com.bd`) — Leading online medicine index (brands, generics, dosages, pharma companies, indications) with website and mobile apps.
2. **Shukhee** (`shukhee.com`, Grameen HealthTech) — 360-degree digital health platform: video consultations, HealthStore online pharmacy, HomeLab tests, Shukhee Sheba Kendra (pharmacy hubs), ambulance/blood bank links.
3. **Jotno** (`jotno.net`) — Telemedicine, chamber appointment booking, digital prescriptions, home test packages, health insurance, family profiles.
4. **One Health** (`onehealth.bd`) — Chamber practice & patient serial booking app, live queue tracking, MFS payments, digital prescriptions/records. *(Distinct from the "One Health Bangladesh" zoonotic public health network.)*
5. **Arogga** (e-pharmacy) & **DocTime** (`doctime.com.bd`, telemedicine) — Major Bangladesh digital pharmacy and telehealth platforms verified during search.
6. **DGHS Facility Registry** (`facilityregistry.dghs.gov.bd`) — Official government registry of public/private health facilities and HRM codes.
7. **Google Maps** — General-purpose location, navigation, and crowdsourced POI platform.
8. **Informal Local Channels** — Word-of-mouth, hospital guards/staff, local Facebook groups, and informal brokers (*dalals*).

---

## 2. Capability Comparison Matrix

| Dimension | MedEx | Shukhee | Jotno | One Health | DGHS Registry | Google Maps |
| --- | --- | --- | --- | --- | --- | --- |
| **Product Purpose** | Medicine index (`VERIFIED`) | Telehealth, e-pharmacy, home labs (`VERIFIED`) | Telehealth, booking, EHR (`VERIFIED`) | Doctor serial & chamber mgmt (`VERIFIED`) | Official facility registry (`VERIFIED`) | General maps & POI (`VERIFIED`) |
| **Target Audience** | Patients, doctors, pharmacists (`VERIFIED`) | Citizens & remote hubs (`VERIFIED`) | Urban/general patients (`VERIFIED`) | Chamber patients & doctors (`VERIFIED`) | Admins, researchers, public (`VERIFIED`) | General public (`VERIFIED`) |
| **Hospital Navigation Guide** | `NOT_APPLICABLE` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_APPLICABLE` | `NOT_VERIFIED` (admin metadata only) | `NOT_VERIFIED` (outer pin only) |
| **Doctor Info / Schedules** | `NOT_APPLICABLE` | `VERIFIED` (telehealth) | `VERIFIED` (chamber + video) | `VERIFIED` (serial/queue) | `NOT_VERIFIED` (HRM counts) | `NOT_VERIFIED` |
| **Diagnostic Service Discovery** | `NOT_APPLICABLE` | `VERIFIED` (HomeLab) | `VERIFIED` (packages) | `NOT_VERIFIED` | `VERIFIED` (registered list) | `VERIFIED` (POI pins, no test catalog) |
| **Diagnostic Price Transparency** | `NOT_APPLICABLE` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_APPLICABLE` | `NOT_VERIFIED` | `NOT_VERIFIED` |
| **Medicine Info & Prices** | `VERIFIED` | `VERIFIED` (HealthStore) | `NOT_VERIFIED` | `NOT_APPLICABLE` | `NOT_APPLICABLE` | `NOT_APPLICABLE` |
| **Location-Based Discovery** | `NOT_APPLICABLE` | `VERIFIED` (SSK hubs) | `NOT_VERIFIED` | `NOT_VERIFIED` | `VERIFIED` (address/division) | `VERIFIED` |
| **Data Verification** | `VERIFIED` (curated index) | `VERIFIED` (partner network) | `VERIFIED` (partner network) | `VERIFIED` (chamber-linked) | `VERIFIED` (govt registry) | Crowdsourced (`VERIFIED`) |
| **Community Contributions** | `NOT_VERIFIED` | `NOT_APPLICABLE` | `NOT_APPLICABLE` | `NOT_APPLICABLE` | `NOT_APPLICABLE` | `VERIFIED` (reviews/edits) |
| **Bengali Support** | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` | `VERIFIED` (Bangla Rx instructions) | `NOT_VERIFIED` | `VERIFIED` |
| **Accessibility (Elderly/Low-Lit)** | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` |
| **Offline Capabilities** | `VERIFIED` (app offline/online) | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` | `NOT_VERIFIED` | `VERIFIED` (offline maps) |
| **Website / Mobile App** | Web + Android + iOS (`VERIFIED`) | Web + App (`VERIFIED`) | Web + App (`VERIFIED`) | Web + App (`VERIFIED`) | Web (`VERIFIED`) | Web + App (`VERIFIED`) |
| **Business Model** | Pharma/ad/portal (`NOT_VERIFIED` details) | Commercial telehealth & store (`VERIFIED`) | Commercial telehealth & insurance (`VERIFIED`) | Commercial SaaS/booking (`VERIFIED`) | Government public service (`VERIFIED`) | Ad/platform (`VERIFIED`) |
| **Trust & Safety Practices** | Professional drug reference (`VERIFIED`) | Licensed doctors (`VERIFIED`) | Licensed doctors (`VERIFIED`) | Digital payments & records (`VERIFIED`) | Official govt source (`VERIFIED`) | Unmoderated review risk (`NOT_VERIFIED` local accuracy) |

---

## 3. Identified Market Gaps & Opportunities

1. **District Public Hospital Wayfinding Gap:** Existing commercial apps focus on private telemedicine, e-pharmacy, or private chamber serials—none were verified to provide plain-Bengali, step-by-step navigation for public district hospitals like Thakurgaon 250-bed General Hospital.
2. **Local Diagnostic Test Price Comparison Gap:** While telehealth apps sell home-test packages, citizens visiting Thakurgaon lack a neutral, side-by-side comparison of diagnostic test prices across nearby local centers with verification timestamps.
3. **Offline-Resilient Civic Directory Gap:** Rural/low-income users with intermittent data need a lightweight, Bengali-first directory and emergency contact cache that works without commercial lock-in.
4. **Human-Moderated Civic Corrections:** Google Maps edits lack healthcare-specific structure (test catalogs, OPD sequences, verified rate cards), creating an opportunity for a structured, human-moderated civic model.
