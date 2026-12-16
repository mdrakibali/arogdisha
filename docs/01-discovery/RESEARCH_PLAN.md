# Field Research Plan — Thakurgaon Pilot Discovery

- **Document Status:** Ready for Execution (**Deferred to Phase 07** by Owner Decision on `2026-12-16`)
- **Execution Status:** `NOT_STARTED` (No interviews or observations have been conducted; **DEFERRED** until functional frontend prototypes are ready in **Phase 07 — Admin Frontend and Product Validation**)

---

## 1. Research Objectives

1. Validate which of the 17 preliminary problem hypotheses (`PROB-001`–`PROB-017`) are most severe and frequent for citizens in Thakurgaon.
2. Understand how patients and caregivers currently navigate Thakurgaon 250-bed General Hospital, find doctor schedules, compare diagnostic prices, and locate pharmacies.
3. Assess smartphone ownership, mobile internet access, Bengali UI comprehension, and willingness to use a website vs. downloading a signed Android APK.
4. Evaluate practical availability and update cadence of public and private facility/price data.

---

## 2. Core Research Questions

1. How do patients and caregivers currently find hospital departments, doctor availability, diagnostic centers, and pharmacies in Thakurgaon?
2. What causes the greatest confusion, delay, or unexpected cost during a typical hospital visit?
3. How do citizens verify whether healthcare information or prices are accurate?
4. Do target users prefer a mobile website, a Play Store app, or a signed APK download from the official website?
5. What makes citizens feel safe or unsafe when reporting inaccurate information or service concerns?

---

## 3. Recruitment Strategy, Sample Size & Locations

### Two-Stage Sampling Approach

- **Stage 1 (Initial Small Discovery Round — Recommended First):**
  - 6–8 Patients / Caregivers
  - 2–3 Nurses / Healthcare Workers
  - 2–3 Diagnostic Center / Pharmacy Operators
  - Purpose: Test questionnaire clarity, neutrality, and local terminology before expanding.
- **Stage 2 (Expanded Validation Round, if needed):**
  - Expand up to 15–20 Patients/Caregivers (balancing rural upazila visitors, elderly/caregiver pairs, and Sadar residents) plus 4–5 service providers/volunteers.

### Research Locations

- Public waiting/seating areas outside OPD or nearby tea stalls/pharmacies **outside** emergency/critical care zones.
- Nearby diagnostic center reception desks and pharmacies (with operator permission).
- Community volunteer meetups or local public spaces.

### Sampling Limitations

- Qualitative convenience/purposive sample is not statistically representative of all Thakurgaon residents.
- Emergency patients and critically ill individuals are excluded for ethical reasons.

---

## 4. Methodology

- **Semi-Structured Interviews (10–15 minutes):** Conducted in natural Bengali using neutral, non-leading questionnaires under [field-research/](./field-research/README.md).
- **Non-Intrusive Observation:** Walk-through observation of public signage, ticket counter flow, and visible public rate boards (no photos of patients, prescriptions, or staff without explicit permission).

---

## 5. Ethics, Consent, Data Minimization & Safety

- **Voluntary Informed Consent:** Follow [CONSENT_GUIDELINES.md](./field-research/CONSENT_GUIDELINES.md); verbal consent in Bengali is recorded only via anonymous participant code (e.g., `P-01`, `C-01`).
- **Zero Sensitive PII:** **Never** collect NID numbers, medical records, prescriptions, diagnoses, patient registration IDs, unnecessary phone numbers, or names of alleged offenders.
- **No Emergency Disruption:** Never interview anyone in distress, emergency rooms, or active clinical duties.
- **Institutional Permission:** Request permission before interviewing staff on premises or photographing posted rate boards.
- **Storage Rule:** Keep raw field notes/audio strictly outside the Git repository (e.g., encrypted local folder covered by `.gitignore`). Commit **only** sanitized, aggregated findings.

---

## 6. Bias Mitigation & Analysis

- Use neutral phrasing (never assume a participant met a broker or faced harassment).
- Triangulate patient/caregiver accounts with health worker and service provider perspectives.
- Synthesize findings into [FINDINGS_TEMPLATE.md](./field-research/FINDINGS_TEMPLATE.md) (or a sanitized summary) to confirm, refine, or reject `PROB-001`–`PROB-017` and update personas/journeys.

---

## 7. Validation Criteria & Mandatory Checkpoint (Phase 07)

By project owner decision (`2026-12-16`), Milestone B execution is moved to **Phase 07 — Admin Frontend and Product Validation** so interviews can pair with functional frontend prototypes. This serves as a **mandatory validation checkpoint before Phase 08 (Backend System Architecture) and Phase 11 (Production Release)**:

1. Initial discovery round interviews and prototype usability observations are completed in Thakurgaon.
2. Sanitized, aggregated findings are documented in [FINDINGS_TEMPLATE.md](./field-research/FINDINGS_TEMPLATE.md) without PII.
3. All core problem hypotheses, personas, and data source assumptions are assessed against real field evidence before backend lock-in.
