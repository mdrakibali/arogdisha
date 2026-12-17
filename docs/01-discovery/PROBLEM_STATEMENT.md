# Problem Statement & Problem Discovery — Arogdisha

- **Document Status:** Draft (Phase 01 — Milestone A: Desk Research & Hypothesis Framing)
- **Research Integrity Note:** All problem statements below are **preliminary hypotheses** informed by desk research where cited. Field validation in Thakurgaon (Milestone B) is **pending**; therefore, no unsupported numerical scores are assigned.

---

## 1. Problem Classification & Prioritization Framework

### Addressability Categories

1. **Directly addressable through software** — Information organization, search, navigation guides, price comparison UI, offline caching.
2. **Partially addressable through software** — Software improves transparency and reporting, but real-world impact depends on user adoption, moderation capacity, or offline behavior.
3. **Dependent on institutional cooperation** — Requires live/authoritative feeds or official endorsement from hospitals or regulators to fully solve.
4. **Outside the product's control** — Structural healthcare staffing, physical infrastructure, or socioeconomic barriers beyond software.

### Qualitative Prioritization Criteria

Problems are prioritized qualitatively across five dimensions (using `High` / `Medium` / `Low` bands only where evidence supports it, or `Pending Validation`):

- **User Impact:** Severity of financial, time, or emotional harm to patients/caregivers.
- **Frequency:** How often the issue occurs during typical care-seeking.
- **Severity:** Urgency/risk when the problem occurs.
- **Feasibility:** Practicality of addressing via Arogdisha's frontend-first, human-moderated model.
- **Evidence Confidence:** `MODERATE` (corroborated by multiple public/desk sources) vs. `LOW` (hypothesis awaiting field validation).

---

## 2. Problem Catalog (`PROB-001` to `PROB-017`)

### `PROB-001` — Healthcare Information Fragmentation

- **Description:** Citizens lack a single, structured source for hospital departments, nearby diagnostic centers, pharmacies, and emergency contacts.
- **Affected Users:** Patients, caregivers, rural visitors, healthcare workers.
- **Context:** Information is scattered across physical signboards, word-of-mouth, Facebook posts, and partial directory sites.
- **Potential Root Causes:** No unified local civic directory; fragmented public vs. private facility records.
- **User Impact:** Wasted travel time, repeated visits, and confusion during urgent care.
- **Current Alternatives:** Asking acquaintances, calling relatives, asking security guards or passersby.
- **Available Evidence:** Desk research confirms DGHS Facility Registry lists facility codes/contacts, while private clinic/diagnostic/pharmacy details are dispersed across separate portals.
- **Evidence Confidence:** `MODERATE`
- **Research Status:** `HYPOTHESIS_WITH_DESK_EVIDENCE` (requires field validation)
- **Classification:** 1. Directly addressable through software
- **Potential Product Intervention:** Unified, searchable Bengali-first local directory.
- **Limitations:** Requires ongoing human curation to stay complete.
- **Validation Requirements:** Confirm where Thakurgaon citizens currently search for facility info.

### `PROB-002` — Difficulty Navigating Hospital Services

- **Description:** First-time and rural visitors struggle to locate ticket counters, OPD rooms, wards, labs, and emergency units inside large public hospitals.
- **Affected Users:** Rural patients, elderly citizens, caregivers, low-literacy visitors.
- **Context:** Thakurgaon 250-bed General Hospital serves a wide district catchment with high daily patient volume.
- **Potential Root Causes:** Complex multi-building/floor layouts, unclear signage, overcrowding, lack of plain-Bengali step-by-step guides.
- **User Impact:** Delayed care, missed OPD hours, anxiety, vulnerability to brokers.
- **Current Alternatives:** Asking staff/guards, following crowds, relying on intermediaries.
- **Available Evidence:** Public news reports highlight overcrowding and patient suffering at Thakurgaon General Hospital; exact internal wayfinding friction needs field observation.
- **Evidence Confidence:** `LOW` (wayfinding specifics unverified in field)
- **Research Status:** `HYPOTHESIS_PENDING_FIELD_VALIDATION`
- **Classification:** 2. Partially addressable through software
- **Potential Product Intervention:** Step-by-step Bengali hospital navigation guides (ticket → OPD → test → pharmacy).
- **Limitations:** Physical signage and crowding remain outside software control.
- **Validation Requirements:** Observe hospital entry/OPD flow and interview patients/caregivers.

### `PROB-003` — Dependency on Intermediaries and Brokers (*Dalals*)

- **Description:** Confused or urgent patients are steered by informal brokers toward specific private diagnostic centers or clinics.
- **Affected Users:** Rural, low-income, elderly, and first-time patients/caregivers.
- **Context:** Desk research (national DGHS crackdowns and ACC/news reports on Thakurgaon General Hospital) documents broker (*dalal*) syndicates and external test steering as a recurring concern.
- **Potential Root Causes:** Information asymmetry, hospital overcrowding, commission incentives from private labs.
- **User Impact:** Inflated diagnostic/treatment costs, unnecessary tests, loss of trust.
- **Current Alternatives:** Relying on trusted relatives or hospital staff for guidance.
- **Available Evidence:** Reported in credible national news (`tbsnews.net`) and regional reporting (`ajkerpatrika.com` ACC drives).
- **Evidence Confidence:** `MODERATE`
- **Research Status:** `HYPOTHESIS_WITH_DESK_EVIDENCE`
- **Classification:** 2. Partially addressable through software
- **Potential Product Intervention:** Transparent self-service navigation + verified diagnostic price comparison + safe reporting.
- **Limitations:** Software alone cannot enforce physical security against brokers.
- **Validation Requirements:** Assess via neutral field questions how often patients rely on intermediaries and what information would reduce that need.

### `PROB-004` — Information Asymmetry Between Patients and Service Providers

- **Description:** Patients often do not know which services are available at the public hospital versus private facilities, or what standard fees apply.
- **Affected Users:** Patients, caregivers, low-income citizens.
- **Context:** Lack of visible, plain-language service availability and fee schedules.
- **Potential Root Causes:** Technical medical terminology, lack of public-facing service catalogs.
- **User Impact:** Financial surprises and inability to make informed care choices.
- **Current Alternatives:** Verbal inquiry at counters or private clinics.
- **Available Evidence:** Indirectly supported by ACC/news reports on patients being steered to external tests; requires local confirmation.
- **Evidence Confidence:** `LOW`
- **Research Status:** `HYPOTHESIS_PENDING_FIELD_VALIDATION`
- **Classification:** 2. Partially addressable through software
- **Potential Product Intervention:** Plain-Bengali service explanations and public vs. private option clarity.
- **Limitations:** Real-time public hospital stock/equipment availability requires institutional cooperation.
- **Validation Requirements:** Ask patients/health workers which service details are hardest to know beforehand.

### `PROB-005` — Lack of Accessible Doctor Schedule Information

- **Description:** Citizens lack reliable, up-to-date information on specialist availability, OPD hours, and private chamber schedules in Thakurgaon.
- **Affected Users:** Patients, caregivers traveling from upazilas.
- **Context:** Rural patients often travel long distances only to find a doctor unavailable.
- **Potential Root Causes:** Dynamic schedules, emergency leave, lack of centralized schedule updates.
- **User Impact:** Wasted transport money, lost daily wages, delayed treatment.
- **Current Alternatives:** Calling local contacts or visiting chambers in person.
- **Available Evidence:** Anecdotal/hypothesis; no verified Thakurgaon schedule audit yet.
- **Evidence Confidence:** `LOW`
- **Research Status:** `HYPOTHESIS_PENDING_FIELD_VALIDATION`
- **Classification:** 3. Dependent on institutional cooperation (for real-time accuracy; partially addressable for baseline schedules)
- **Potential Product Intervention:** Doctor directory with baseline schedules and "last verified" timestamps.
- **Limitations:** Same-day absences cannot be guaranteed without facility cooperation.
- **Validation Requirements:** Check how schedules are currently posted and how often they change.

### `PROB-006` — Diagnostic Test Pricing Uncertainty

- **Description:** Patients cannot easily compare prices for common diagnostic tests (e.g., CBC, X-ray, USG, ECG) across nearby diagnostic centers.
- **Affected Users:** Patients, caregivers, low-income households.
- **Context:** Price variations between public hospital fees and private diagnostic centers are rarely published in one place.
- **Potential Root Causes:** No standardized public price comparison tool; commission-driven pricing.
- **User Impact:** Overpaying for tests or skipping prescribed tests due to cost uncertainty.
- **Current Alternatives:** Walking center-to-center to ask prices, or accepting whichever center a broker/referrer suggests.
- **Available Evidence:** Desk research notes diagnostic steering concerns; local price dispersion in Thakurgaon is unverified.
- **Evidence Confidence:** `LOW`
- **Research Status:** `HYPOTHESIS_PENDING_FIELD_VALIDATION`
- **Classification:** 1. Directly addressable through software (with human verification)
- **Potential Product Intervention:** Verified diagnostic test price comparison with range, center details, and verification date.
- **Limitations:** Prices change; requires periodic re-verification.
- **Validation Requirements:** Survey citizens on price awareness and check diagnostic centers' willingness to share rate cards.

### `PROB-007` — Difficulty Discovering Diagnostic Centers

- **Description:** Citizens struggle to find nearby, registered diagnostic centers that perform specific prescribed tests.
- **Affected Users:** Out-of-town patients, caregivers.
- **Context:** Many diagnostic centers cluster near the hospital, making quality and capability differentiation hard.
- **Potential Root Causes:** Generic map pins lack test-level metadata and registration status.
- **User Impact:** Trial-and-error visits to centers that do not offer a needed test.
- **Current Alternatives:** Google Maps (limited test metadata), local word-of-mouth.
- **Available Evidence:** Competitor analysis confirms Google Maps lacks structured Bangladeshi diagnostic test catalogs.
- **Evidence Confidence:** `MODERATE`
- **Research Status:** `HYPOTHESIS_WITH_DESK_EVIDENCE`
- **Classification:** 1. Directly addressable through software
- **Potential Product Intervention:** Diagnostic center directory filterable by test, distance, and verification status.
- **Limitations:** Requires initial field mapping and periodic updates.
- **Validation Requirements:** Validate how patients currently choose diagnostic centers.

### `PROB-008` — Difficulty Discovering Pharmacies

- **Description:** Patients and caregivers—especially at night or in unfamiliar areas—struggle to locate nearby open pharmacies.
- **Affected Users:** Patients, caregivers, emergency visitors.
- **Context:** Urgent medicine needs outside daytime hours require accurate location and opening-hour data.
- **Potential Root Causes:** Incomplete map listings and missing operating-hour data.
- **User Impact:** Delays in obtaining urgent medicines.
- **Current Alternatives:** Asking locals, searching near hospital gates, Google Maps.
- **Available Evidence:** Hypothesis; local pharmacy hours accuracy on Google Maps in Thakurgaon is unverified.
- **Evidence Confidence:** `LOW`
- **Research Status:** `HYPOTHESIS_PENDING_FIELD_VALIDATION`
- **Classification:** 1. Directly addressable through software
- **Potential Product Intervention:** Map-based pharmacy directory with opening hours and offline cache.
- **Limitations:** Real-time medicine stock is outside initial scope.
- **Validation Requirements:** Test pharmacy discovery needs in field interviews.

### `PROB-009` — Medicine Pricing Information Gaps

- **Description:** Citizens often do not know official maximum retail prices (MRP) or generic alternatives for prescribed medicines.
- **Affected Users:** Low-income patients, chronic-care patients, caregivers.
- **Context:** While DGDA publishes official prices and MedEx indexes brands/generics in English/online, low-literacy rural users may not access them easily.
- **Potential Root Causes:** English-heavy medical interfaces, lack of plain-Bengali price/generic lookup.
- **User Impact:** Difficulty budgeting for prescriptions or spotting overcharging.
- **Current Alternatives:** Relying on pharmacy counter quotes, MedEx (for literate/online users), DGDA Drug Verification app.
- **Available Evidence:** DGDA portal/app and MedEx exist (`VERIFIED` in desk research); local adoption in Thakurgaon is unverified.
- **Evidence Confidence:** `MODERATE`
- **Research Status:** `HYPOTHESIS_WITH_DESK_EVIDENCE`
- **Classification:** 1. Directly addressable through software
- **Potential Product Intervention:** Bengali-friendly reference medicine/MRP lookup linked to verified DGDA data (without prescribing).
- **Limitations:** Must not substitute for pharmacist/doctor advice on brand substitution.
- **Validation Requirements:** Assess whether citizens check medicine prices and what format is understandable.

### `PROB-010` — Limited Access to Reliable Emergency Contacts

- **Description:** In emergencies, citizens struggle to quickly find verified local ambulance, hospital emergency desk, blood bank, and helpline numbers (e.g., 16263, 999).
- **Affected Users:** All citizens, especially rural and elderly users.
- **Context:** Numbers may be outdated, buried in websites, or unavailable offline.
- **Potential Root Causes:** No offline-first, single-tap Bengali emergency contact directory for Thakurgaon.
- **User Impact:** Critical delays during medical emergencies.
- **Current Alternatives:** Calling 999, Shastho Batayon (16263), or personal contacts.
- **Available Evidence:** 16263 is verified nationwide; local Thakurgaon ambulance/blood bank reliability needs field check.
- **Evidence Confidence:** `MODERATE`
- **Research Status:** `HYPOTHESIS_WITH_DESK_EVIDENCE`
- **Classification:** 1. Directly addressable through software
- **Potential Product Intervention:** Offline-accessible, one-tap verified emergency contact directory.
- **Limitations:** Does not dispatch ambulances directly.
- **Validation Requirements:** Verify local emergency numbers and user recall of 16263/999.

### `PROB-011` — Difficulty Reporting Inaccurate Information

- **Description:** When citizens encounter wrong phone numbers, closed clinics, or changed prices, there is no simple way to flag corrections.
- **Affected Users:** Citizens, community contributors, health workers.
- **Context:** Static directories quickly rot without lightweight feedback loops.
- **Potential Root Causes:** Lack of accessible Bengali correction forms with human moderation.
- **User Impact:** Loss of trust in digital directories.
- **Current Alternatives:** Ignoring errors or abandoning the platform.
- **Available Evidence:** General civic-tech pattern; specific user willingness to report in Thakurgaon is unverified.
- **Evidence Confidence:** `LOW`
- **Research Status:** `HYPOTHESIS_PENDING_FIELD_VALIDATION`
- **Classification:** 1. Directly addressable through software
- **Potential Product Intervention:** Simple "Report incorrect info" flow routed to human moderators.
- **Limitations:** Effectiveness depends on moderator turnaround time.
- **Validation Requirements:** Test preferred reporting methods (form vs. quick tag) in discovery.

### `PROB-012` — Harassment and Unsafe Reporting Experiences

- **Description:** Patients or caregivers experiencing broker harassment or misconduct may fear retaliation or lack safe reporting channels.
- **Affected Users:** Patients, caregivers, female visitors, low-income citizens.
- **Context:** Official channels like Shastho Batayon (16263) and GRS (`grs.gov.bd`) exist, but citizens may be unaware of them or hesitant to use them.
- **Potential Root Causes:** Fear of retaliation, complex complaint portals, low awareness of GRS/16263.
- **User Impact:** Unaddressed misconduct and emotional distress.
- **Current Alternatives:** Shastho Batayon (16263), GRS (`grs.gov.bd`), or staying silent.
- **Available Evidence:** GRS and 16263 verified in desk research; local awareness and safety perceptions are unverified.
- **Evidence Confidence:** `LOW`
- **Research Status:** `HYPOTHESIS_PENDING_FIELD_VALIDATION`
- **Classification:** 2. Partially addressable through software (signposting official channels + private internal moderation; **must never publish unverified personal allegations**)
- **Potential Product Intervention:** Clear Bengali guide to official channels (16263/GRS) + strictly confidential, non-public feedback intake.
- **Limitations:** Arogdisha has no law-enforcement or administrative disciplinary authority.
- **Validation Requirements:** Explore safe reporting preferences neutrally without assuming harassment occurred.

### `PROB-013` — Outdated or Inconsistent Healthcare Information

- **Description:** Publicly available hospital/clinic details online often conflict or become stale over time.
- **Affected Users:** All users, moderators.
- **Context:** Directory websites rarely display when a price or schedule was last verified.
- **Potential Root Causes:** One-time data scraping without re-verification workflows.
- **User Impact:** Wasted trips and distrust.
- **Current Alternatives:** Calling ahead (if phone numbers work).
- **Available Evidence:** Common across third-party directory sites; needs local audit.
- **Evidence Confidence:** `LOW`
- **Research Status:** `HYPOTHESIS_PENDING_FIELD_VALIDATION`
- **Classification:** 2. Partially addressable through software
- **Potential Product Intervention:** Mandatory `last_verified_at` timestamps, staleness badges, and scheduled re-verification queues.
- **Limitations:** Requires sustained human operational effort.
- **Validation Requirements:** Determine acceptable staleness thresholds with users.

### `PROB-014` — Limited Digital Literacy

- **Description:** Many rural and low-income citizens struggle with complex app navigation, English labels, and multi-step forms.
- **Affected Users:** Rural citizens, elderly users, first-time smartphone users.
- **Context:** GSMA data (2024–2025) identifies illiteracy and lack of digital skills (19%–28%) as the single largest barrier to mobile internet use in Bangladesh.
- **Potential Root Causes:** Urban-centric app design, English terminology, dense UIs.
- **User Impact:** Exclusion from digital health tools; reliance on intermediaries.
- **Current Alternatives:** Relying on younger family members or caregivers.
- **Available Evidence:** Corroborated by GSMA mobile internet connectivity findings (`viewsbangladesh.com` / GSMA).
- **Evidence Confidence:** `MODERATE`
- **Research Status:** `HYPOTHESIS_WITH_DESK_EVIDENCE`
- **Classification:** 1. Directly addressable through software (UX/UI design)
- **Potential Product Intervention:** Icon-assisted Bengali-first UI, minimal steps, clear typography, caregiver-friendly sharing.
- **Limitations:** Users without any smartphone access still depend on caregivers or printed/community assistance.
- **Validation Requirements:** Test UI comprehension and device habits in Phase 01 & Phase 03.

### `PROB-015` — Accessibility Challenges for Elderly Users

- **Description:** Elderly patients face visual, motor, and cognitive barriers on small-screen mobile interfaces.
- **Affected Users:** Elderly patients and elderly caregivers.
- **Context:** Small fonts, low contrast, and tiny tap targets hinder independent use.
- **Potential Root Causes:** Lack of accessibility-first design standards.
- **User Impact:** Inability to read schedules, emergency contacts, or navigation steps.
- **Current Alternatives:** Asking younger relatives to read or operate phones.
- **Available Evidence:** General accessibility principle; specific Thakurgaon elderly smartphone usage needs field check.
- **Evidence Confidence:** `LOW`
- **Research Status:** `HYPOTHESIS_PENDING_FIELD_VALIDATION`
- **Classification:** 1. Directly addressable through software
- **Potential Product Intervention:** Large readable Bengali typography, high-contrast colors, generous tap targets, screen-reader labels.
- **Limitations:** Cannot help users who do not own or share a device.
- **Validation Requirements:** Assess elderly smartphone access vs. caregiver-assisted usage.

### `PROB-016` — Poor Internet Connectivity

- **Description:** Rural and hospital-corridor areas may experience weak mobile data or users may lack active data packs.
- **Affected Users:** Rural patients, low-income users.
- **Context:** GSMA/BBS data shows rural mobile internet usage (~27%) lags urban areas (~43%), with data affordability cited as a key barrier.
- **Potential Root Causes:** Data costs, indoor/rural signal drops.
- **User Impact:** Inability to load maps, directories, or emergency numbers when needed most.
- **Current Alternatives:** Screenshots, written notes, phone calls.
- **Available Evidence:** GSMA & BBS 2024–2025 rural connectivity reports (`newagebd.net`, `viewsbangladesh.com`).
- **Evidence Confidence:** `MODERATE`
- **Research Status:** `HYPOTHESIS_WITH_DESK_EVIDENCE`
- **Classification:** 1. Directly addressable through software
- **Potential Product Intervention:** Lightweight web pages + Expo SQLite offline data caching in the Android app.
- **Limitations:** Initial sync and APK download still require connectivity.
- **Validation Requirements:** Test typical mobile data availability and APK download willingness in Thakurgaon.

### `PROB-017` — Lack of Understandable Bengali Healthcare Service Information

- **Description:** Medical department names, test names, and hospital procedures are often written in English or technical jargon.
- **Affected Users:** Ordinary citizens, rural patients, caregivers.
- **Context:** Patients may not know what "Cardiology", "Pathology", or "CBC" means in practical terms.
- **Potential Root Causes:** Clinical naming conventions without citizen-friendly Bengali explanations.
- **User Impact:** Confusion about where to go and what tests are being ordered.
- **Current Alternatives:** Asking doctors, nurses, or pharmacy staff to explain.
- **Available Evidence:** Hypothesis; needs field validation on which terms cause the most confusion.
- **Evidence Confidence:** `LOW`
- **Research Status:** `HYPOTHESIS_PENDING_FIELD_VALIDATION`
- **Classification:** 1. Directly addressable through software
- **Potential Product Intervention:** Dual-language labels (plain Bengali explanation + standard English/clinical term).
- **Limitations:** Must avoid giving clinical interpretations of test results.
- **Validation Requirements:** Collect common confusing terms during field interviews.
