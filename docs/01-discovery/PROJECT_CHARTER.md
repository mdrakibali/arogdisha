# Project Charter — Arogdisha (আরোগদিশা)

- **Document Status:** Draft (Phase 01 — Discovery Foundation)
- **Access / Approval Status:** Pending Project Owner Approval
- **Repository:** `mdrakibali/arogdisha` (MIT License)

---

## 1. Project Background

Citizens seeking healthcare in district-level Bangladesh frequently encounter fragmented service information, unclear hospital navigation, opaque diagnostic pricing, and informal intermediaries (*dalals*). **Arogdisha (আরোগদিশা)**—with the Bengali tagline *সঠিক তথ্য, সুস্থতার পথে।* ("Your direction to better healthcare.")—is proposed as an independent, citizen-centric HealthTech and CivicTech platform to address these information and navigation barriers.

### Why Thakurgaon as the Initial Pilot Area

**Thakurgaon District** (centered on **Thakurgaon 250-bed General Hospital**, Facility ID `10001687` in the DGHS Facility Registry, located in Sorkarpara, Thakurgaon Sadar) provides a focused, high-need regional pilot boundary:

- It is a district-level secondary public hospital serving a predominantly rural catchment population across Thakurgaon Sadar, Baliadangi, Haripur, Pirganj, and Ranisankail upazilas.
- The surrounding ecosystem (nearby diagnostic centers, private clinics, and pharmacies) is compact enough to map and verify manually during a controlled pilot before scaling to other districts in Bangladesh.
- Public news and Anti-Corruption Commission (ACC) drives documented in desk research have highlighted recurring local challenges around broker interference, external diagnostic steering, and patient navigation strain—making it a relevant context to test whether transparent, verified civic information improves citizen navigation.

---

## 2. Product Identity & Purpose

- **Product Name:** Arogdisha (আরোগদিশা)
- **Category:** HealthTech and CivicTech
- **Purpose:** Provide an accessible, Bengali-first, human-verified healthcare information, facility navigation, and service/price transparency platform.
- **Platforms:**
  1. **Public Website** (independently usable; also distributes the signed Android APK)
  2. **Android Mobile Application** (offline-capable field companion; initial distribution via signed APK on the official website)
  3. **Administration & Moderation Portal** (human verification, correction triage, and safety moderation)

---

## 3. Mission & Proposed Outcomes

### Mission

Empower ordinary citizens—especially rural, elderly, and low-income patients and caregivers—with trustworthy, easy-to-understand healthcare facility, navigation, and pricing information in Bengali.

### Proposed Outcomes *(Hypotheses to Validate in Phase 01–11)*

- Reduced confusion when navigating hospital departments, counters, and nearby facilities.
- Greater transparency around diagnostic test and medicine pricing.
- Reduced dependency on informal brokers and unnecessary intermediaries.
- Safe, moderated mechanisms for citizens to report outdated or inaccurate facility information.

---

## 4. Initial Geographical Scope & Target Beneficiaries

- **Initial Scope:** Thakurgaon, Bangladesh (Thakurgaon 250-bed General Hospital and surrounding diagnostic centers, pharmacies, and emergency contacts).
- **Future Scope:** Expansion across Bangladesh, contingent on Thakurgaon pilot validation and operational sustainability.
- **Target Beneficiaries:** Patients, caregivers/family members, rural and elderly citizens, low-income households, users with limited digital literacy, healthcare workers, community volunteers, and local service providers.

---

## 5. Product Boundaries & Non-Institutional Disclaimer

- **Independent Civic Initiative:** Arogdisha is **not** an official government hospital application and does **not** claim institutional authorization or endorsement from Thakurgaon 250-bed General Hospital, DGHS, or the Ministry of Health and Family Welfare.
- **Not Medical Software:** Arogdisha does **not** provide medical diagnosis, clinical triage, prescriptions, telemedicine, or electronic health records (EHR).
- **No Unverified Allegations:** The platform will never publish unverified allegations against identifiable individuals.
- **No Unauthorized System Access:** Arogdisha will not scrape or access restricted internal hospital systems.

---

## 6. Constraints & Development Methodology

- **Methodology:** Documentation-first, frontend-first, API-contract-first, Cloudflare-first proposed architecture, monorepo, iterative Agile SDLC, and security-conscious development.
- **Resource & Operational Constraints:** Independent project without guaranteed institutional data feeds; requires sustainable human moderation and periodic re-verification.
- **Privacy & Legal Constraints:** Strict data minimization (no patient medical records, no NID numbers); legal and privacy compliance review required before public pilot launch.
- **Distribution Constraint:** Initial Android release via direct signed APK on the official website rather than Google Play Store.

---

## 7. Stakeholders & Project Ownership

- **Project Owner:** Md Rakib Ali (`mdrakibali/arogdisha`) — holds final approval authority over scope, architecture, releases, and governance.
- **Preliminary Stakeholders:** Citizens/patients, caregivers, nurses/healthcare workers, hospital administration, diagnostic centers, pharmacies, community volunteers, moderators, and regulators (detailed in [STAKEHOLDER_ANALYSIS.md](./STAKEHOLDER_ANALYSIS.md); **no formal institutional partnerships are confirmed in Phase 01**).

---

## 8. Major Dependencies & Success Criteria

### Major Dependencies

- Phase 01 field validation in Thakurgaon (Milestone B).
- Phase 02 MVP scoping and preliminary domain model.
- Phase 04 technical PoCs (ViNext vs. OpenNext, Expo/NativeWind, MapLibre).
- Pre-launch security, privacy, and legal compliance review (Phases 08–10).

### Success Criteria

- **Discovery:** Core problem hypotheses and data sources validated with real Thakurgaon field evidence.
- **Engineering:** Frontend contracts validated across Web, Android, and Admin before backend lock-in.
- **Pilot:** Citizens can reliably find verified hospital navigation, schedules, and diagnostic/pharmacy information with transparent verification timestamps.

---

## 9. Approval Requirements

- **Phase 01 Gate:** Project owner approval of Milestone A (Discovery Foundation) and authorization/execution of Milestone B (Field Validation) before advancing to Phase 02 — Requirements Engineering.
