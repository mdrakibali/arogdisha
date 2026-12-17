# Admin & Moderation Workspace Design — Arogdisha

- **Document Status:** `IN_REVIEW`
- **Figma Section:** `15 — Admin & Moderation / Operations workspace` (`52:586`, frames `D01`–`D19`)

---

## 1. Shell & Navigation Architecture (`52:587`)

- **Left Sidebar (`#064E3B` Primary Emerald):**
  - White `arogdisha` logo (`62:239`) + `THAKURGAON • ADMIN` subtitle.
  - **WORKSPACE:** Overview (`D01` `52:587`)
  - **DIRECTORY:** Doctors (`D07` `57:1089`), Clinics & diagnostics (`D02` `52:621`), Blood banks (`D09` `57:1413`), Pharmacies & ambulance (`D10` `57:1565`), Test prices (`D14` `57:2274`)
  - **COMMUNITY:** New submissions (`D11` `57:1716`), Ratings & reviews (`D04` `52:710`), Public complaints (`D15` `57:2426`)
  - **GOVERNANCE:** Verification (`D03` `52:671`), Audit log (`D06` `52:792`), Contributors & roles (`D19` `62:1699`)
  - Bottom staff badge (`Workspace admin / Authorized staff`).
- **Top Utility Bar:** Breadcrumb (`Admin / ...`), global record search (`Search records ⌘K`), and `View site` link.

---

## 2. Core Operational Views & Editors

| View | Figma ID | Purpose & Key Safeguards |
| --- | --- | --- |
| **Overview (`D01`)** | `52:587` | KPI summary cards, Review work queue shortcuts, Publication safeguards card (*"Public ratings count approved reviews only"*, *"No patient medical records stored"*, *"Require sources and audit every decision"*), Recent facility records table |
| **Entity Directories (`D02`, `D07`, `D09`, `D10`, `D14`)** | `52:621`, `57:1089`, `57:1413`, `57:1565`, `57:2274` | Filterable tables showing source (`DGHS`, etc.), verification status (`Registry matched`, `Needs verification`), and editor links |
| **Doctor & Multi-Chamber Editor (`D08`)** | `57:1241`, `59:329` | Manage controlled specialty + independent chambers (weekly days, time slots, fees, contacts, source, verification history); `59:329` demonstrates adding a 3rd chamber |
| **Clinic, Blood Bank, Service & Test Price Editors (`D12`, `D13`, `D16`, `D18`)** | `57:1866`, `57:2002`, `57:2138`, `57:2688` | Multi-service/test editing for clinics and blood banks (service fees only, no blood sales) and comparable test price updates |
| **Contribution Review (`D11`, `D17`)** | `57:1716`, `57:2576` | Inspect staged changes against current published record; approve, reject, or request revision with reason while preserving live data until approved |
| **Ratings & Reviews (`D04`, `D05`)** | `52:710`, `52:752` | Separate public review moderation queue; only `APPROVED` reviews feed public averages |
| **Public Complaints (`D15`)** | `57:2426` | Separate restricted complaint queue; never auto-published; PII redaction & audit logging |
| **Verification & Audit Log (`D03`, `D06`)** | `52:671`, `52:792` | Freshness/source checks and immutable audit trail |
| **Contributors & Permissions (`D19`)** | `62:1699` | View access levels (*Public contributor*, *Trusted verifier*, *Institution representative*, *Admin*), review pending requests, and invite/scope delegated verifiers by category & Thakurgaon upazila |

