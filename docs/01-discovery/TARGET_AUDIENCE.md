# Target Audience — Arogdisha

- **Document Status:** Draft (Phase 01 — Discovery Foundation)
- **Evidence Note:** National connectivity and literacy context is informed by GSMA and BBS 2024–2025 reports cited in [DESK_RESEARCH.md](./DESK_RESEARCH.md). Local Thakurgaon user habits, device ownership, and APK installation willingness remain **pending field validation**.

---

## 1. Audience Tiers

### Primary Users

- **Patients** (general, rural, low-income, and chronic-care patients visiting Thakurgaon 250-bed General Hospital and nearby facilities)
- **Patient Family Members & Caregivers** (often younger or more digitally literate relatives who accompany patients and operate phones on their behalf)

### Secondary Users

- **Elderly Citizens & People with Limited Digital Literacy** (may use the app directly with large-text/simple Bengali UI or via a caregiver)
- **Nurses & Healthcare Workers** (may use or reference quick navigation/directory info to guide confused visitors)
- **Diagnostic Service Providers & Pharmacy Operators** (reviewing their facility listings and submitting verified updates)

### Operational Users

- **Community Volunteers / Contributors** (submitting ground-truth facility, schedule, and price updates)
- **Data Moderators & Platform Administrators** (verifying submissions, maintaining data freshness, and handling safety reports)

### Potential Future Users *(Post-Pilot Expansion)*

- Citizens, caregivers, and community volunteers in other districts across Bangladesh.

---

## 2. User Characteristic Analysis

| Characteristic | Observed Context / Working Hypothesis | Validation Needed in Thakurgaon |
| --- | --- | --- |
| **Language Preferences** | Plain Bengali is essential; English-only clinical/test names create comprehension barriers (`PROB-017`). | Identify which Bengali/English dual labels are clearest. |
| **Digital Literacy** | GSMA (2024–2025) notes illiteracy/lack of digital skills (19%–28%) as the top barrier to mobile internet in Bangladesh. | Measure comfort with search, maps, and web forms. |
| **Internet Accessibility** | GSMA/BBS indicate rural mobile internet (~27%) lags urban (~43%), with data cost as a barrier (`PROB-016`). | Assess data-pack availability inside/around the hospital. |
| **Device Availability** | Android dominates affordable smartphones; GSMA notes ~26% rural smartphone ownership vs. ~41% urban, meaning shared family devices are common. | Check smartphone vs. feature-phone ratio among visitors. |
| **Healthcare Info Needs** | Hospital wayfinding, doctor availability, diagnostic prices, nearby pharmacies, and emergency numbers. | Rank top 3 immediate needs during a hospital visit. |
| **Accessibility Requirements** | High contrast, large Bengali fonts, simple icons, minimal steps, and screen-reader support for elderly/low-vision users. | Test font readability and icon comprehension. |
| **Geographic Constraints** | Patients travel from rural upazilas (Baliadangi, Haripur, Pirganj, Ranisankail) to Thakurgaon Sadar. | Confirm travel patterns and pre-visit planning habits. |
| **Trust Concerns** | Skepticism toward unfamiliar apps, fear of wrong prices/schedules, and caution around installing APKs outside Google Play Store. | Test willingness to use Website vs. signed APK download. |

---

## 3. Audience Prioritization Matrix

| Segment | Tier | Urgency of Need | Expected Usage Frequency | Direct Digital Access | Pilot Priority |
| --- | --- | --- | --- | --- | --- |
| **Patient Caregivers** | Primary | High | Moderate–High | High (often smartphone owners) | **P1 (Core)** |
| **Rural & Low-Income Patients** | Primary | High | Episodic / Urgent | Low–Moderate (often caregiver-assisted) | **P1 (Core)** |
| **Elderly & Low-Literacy Citizens** | Secondary | High | Episodic | Low (high accessibility need) | **P1 (Design-critical)** |
| **Data Moderators & Admins** | Operational | High (quality gate) | Daily / Weekly | High (Web portal) | **P1 (Operational)** |
| **Community Volunteers** | Operational | Medium | Weekly | Moderate–High | **P2** |
| **Healthcare Workers / Providers** | Secondary | Medium | Episodic | Moderate–High | **P2** |
| **Other Bangladesh Districts** | Future | — | — | — | **Out of Pilot Scope** |
