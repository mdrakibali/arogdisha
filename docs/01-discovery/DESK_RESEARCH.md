# Desk Research — Arogdisha

- **Document Status:** Draft (Phase 01 — Milestone A)
- **Access Date for All Sources:** `2026-12-16`
- **Research Integrity Note:** Sources below were retrieved via web search on `2026-12-16`. Primary government portals are prioritized over news reports. News reports and Anti-Corruption Commission (ACC) drive summaries are treated as **reported allegations / media accounts**, not independently verified operational statistics. Where exact publication dates were not exposed in search summaries, they are explicitly marked `Not specified in retrieved summary`.

---

## 1. Source Registry

| Source ID | Title / Subject | Publisher | Pub. Date / Event Date | URL | Relevant Findings | Evidence Limitations | Related Problem IDs |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `SRC-001` | DGHS Facility Registry — Thakurgaon 250-bed General Hospital & District Facilities | Directorate General of Health Services (DGHS), MoHFW | Not specified in retrieved summary (live portal) | https://facilityregistry.dghs.gov.bd | Confirms official registry entry: **Thakurgaon District Hospital (250-Bed General Hospital)**, Facility ID `10001687`, Secondary/District level, Sorkarpara, Thakurgaon Sadar, Rangpur Division; email `thakurgaon@hospi.dghs.gov.bd`, phone `+880 561-52021`. Also lists Civil Surgeon Office (`10001686`), Sadar Upazila Health Office (`10001682`), Chest Disease Clinic (`10001688`), Upazila Health Complexes (Baliadangi, Haripur, Pirganj, Ranisankail), union sub-centers, and registered private facilities. | Provides administrative/HRM metadata, not patient-facing OPD room guides, doctor daily schedules, or diagnostic test prices. | `PROB-001`, `PROB-005`, `PROB-007` |
| `SRC-002` | DGDA Official Portal & Drug Verification | Directorate General of Drug Administration (DGDA), MoHFW | Not specified in retrieved summary (live portal) | https://www.dgda.gov.bd | Official regulatory portal for registered allopathic/herbal brands, generics, price amendment circulars, and the official **DGDA Drug Verification** Android app for medicine authentication and MRP checking. | Portal/circulars are formal/regulatory; rural low-literacy usability is unverified. | `PROB-009` |
| `SRC-003` | Shastho Batayon (16263) National Health Call Center | DGHS MIS / MoHFW (also indexed via IEDCR / BASIS) | Not specified in retrieved summary | https://www.dghs.gov.bd | Official 24/7 health helpline (`16263`) offering free MBBS tele-consultations, nearest hospital/ambulance info, and telephonic complaint registration for public/private health services. | Telephonic only; local Thakurgaon awareness and resolution speed are unverified. | `PROB-010`, `PROB-012` |
| `SRC-004` | Grievance Redress System (GRS) | Cabinet Division, Government of Bangladesh | Not specified in retrieved summary (live portal) | https://www.grs.gov.bd | Centralized government grievance portal covering MoHFW; supports registered (OTP) and anonymous complaints with tracking numbers and standard resolution timelines (typically ~30 working days). | Requires digital literacy/web access; awareness among rural Thakurgaon patients is unverified. | `PROB-012` |
| `SRC-005` | Rural Smartphone & Mobile Internet Connectivity in Bangladesh (GSMA / BBS / BTRC Synthesis) | GSMA, Bangladesh Bureau of Statistics (BBS), BTRC (reported via New Age, Views Bangladesh, AMTOB, BSS) | 2024–2025 | https://www.gsma.com | GSMA data indicates rural smartphone penetration (~26%) lags urban (~41%), and rural mobile internet (~27%) lags urban (~43%). Illiteracy/lack of digital skills (19%–28%) is cited as the top barrier alongside device/data affordability. BBS reports ~70–73% national household smartphone ownership and ~50–57% household internet access; BTRC notes >130M internet subscribers (~90% mobile) and ~99% 4G geographic coverage. | National/rural aggregates; Thakurgaon-specific connectivity and smartphone rates require field validation. | `PROB-014`, `PROB-015`, `PROB-016` |
| `SRC-006` | National Crackdowns on Unauthorized Clinics & Hospital *Dalal* Syndicates | The Business Standard (`tbsnews.net`) | Not specified in retrieved summary | https://www.tbsnews.net | Reports DGHS regulatory crackdowns on unauthorized private clinics/diagnostic centers and hospital broker (*dalal*) syndicates accused of steering patients. | National news reporting; reflects enforcement context rather than quantified local incidence. | `PROB-003`, `PROB-004`, `PROB-006` |
| `SRC-007` | ACC Drives & Service Irregularity Reporting at Thakurgaon General Hospital | Ajker Patrika (`ajkerpatrika.com`), Daily Ajker Jonokotha, BSS News | Not specified in retrieved summary | https://www.ajkerpatrika.com | Media reports describe Anti-Corruption Commission (ACC) drives at Thakurgaon General Hospital flagging alleged patient steering toward external diagnostic tests, service provision gaps, patient-area theft concerns, and public proposals to upgrade capacity to 500 beds. | Media accounts of ACC drives and allegations; **must be treated as reported allegations**, not verified statistical baselines. | `PROB-002`, `PROB-003`, `PROB-004`, `PROB-006` |

---

## 2. Evidence Matrix (Desk Research → Problem Hypotheses)

| Problem ID | Hypothesis Summary | Supporting Source(s) | Current Evidence Strength | Remaining Gap for Milestone B |
| --- | --- | --- | --- | --- |
| `PROB-001` | Healthcare information fragmentation | `SRC-001`, `SRC-002` | `MODERATE` | Confirm where Thakurgaon citizens currently search for info |
| `PROB-002` | Hospital internal navigation difficulty | `SRC-007` | `LOW` | Observe OPD/counter flow and interview visitors |
| `PROB-003` | Dependency on brokers (*dalals*) | `SRC-006`, `SRC-007` | `MODERATE` | Assess non-leading citizen experiences with navigation help |
| `PROB-004` | Provider–patient information asymmetry | `SRC-007` | `LOW` | Identify top missing pre-visit service details |
| `PROB-005` | Lack of doctor schedule info | `SRC-001` (no schedule feed) | `LOW` | Audit how schedules are posted locally |
| `PROB-006` | Diagnostic test pricing uncertainty | `SRC-006`, `SRC-007` | `LOW` | Check local price variation & center willingness to share |
| `PROB-007` | Difficulty discovering diagnostic centers | `SRC-001` | `MODERATE` | Check how citizens select diagnostic centers |
| `PROB-008` | Difficulty discovering pharmacies | None yet | `LOW` | Test night/urgent pharmacy discovery needs |
| `PROB-009` | Medicine pricing info gaps | `SRC-002` | `MODERATE` | Assess awareness of DGDA MRP / MedEx |
| `PROB-010` | Emergency contact access | `SRC-003` | `MODERATE` | Verify local Thakurgaon ambulance/blood bank numbers |
| `PROB-011` | Difficulty reporting inaccurate info | None yet | `LOW` | Test preferred correction mechanisms |
| `PROB-012` | Harassment / unsafe reporting | `SRC-003`, `SRC-004` | `LOW` | Explore awareness and trust of 16263 / GRS |
| `PROB-013` | Outdated / inconsistent info | `SRC-001` | `LOW` | Check staleness perception |
| `PROB-014` | Limited digital literacy | `SRC-005` | `MODERATE` | Observe real UI/Bengali comprehension |
| `PROB-015` | Elderly accessibility barriers | `SRC-005` | `LOW` | Assess elderly direct vs. caregiver usage |
| `PROB-016` | Poor internet connectivity | `SRC-005` | `MODERATE` | Check hospital-corridor signal & data-pack habits |
| `PROB-017` | Lack of plain-Bengali service info | `SRC-005` | `LOW` | Collect confusing English/clinical terms |
