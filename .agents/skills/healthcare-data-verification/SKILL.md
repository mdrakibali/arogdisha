---
name: healthcare-data-verification
description: Audit and implement healthcare data provenance, multi-chamber doctor models, blood bank service-fee rules, and verification history in Arogdisha. Use when working on facility, doctor, test price, or verification features.
---

# Healthcare Data Verification — Arogdisha

## Activation & Required Inputs
- **Activate when:** Authoring or reviewing facility, doctor/chamber, clinic/diagnostic, test price, blood bank, pharmacy, ambulance, or verification code/data.
- **Inputs:** `docs/02-requirements/BUSINESS_RULES.md`, `DOMAIN_MODEL.md`, `docs/03-design/DESIGN_ASSETS.md` (`18:138`).
- **Authoritative Rules:** `.agents/rules/13-healthcare-data-moderation.md`.

## Step-by-Step Execution
1. **Check Scope & Disclaimers:** Confirm Thakurgaon-only scope and visible non-government, non-diagnostic, and non-dispatch disclaimers.
2. **Verify Multi-Chamber Doctor Model (`BR-014`, `BR-031`):** Ensure doctors use controlled specialty categories and support multiple independent chambers—each with its own weekly days, time slots, fees, contacts, source, and verification history.
3. **Verify Diagnostic & Blood Bank Rules (`BR-008`–`013`, `BR-030`):**
   - Diagnostic prices specify `BDT`, unit, method distinction, source, and `last_verified_at`; missing prices show `Unavailable` (`null`), never `0`; neutral sorting only.
   - Blood banks list transfusion-related services, tests, and service fees only—reject any blood-sale wording or pricing.
4. **Check External Directions (`BR-037`):** Confirm external Google Maps links only, with zero embedded maps, distances, or ETAs.
5. **Check Provenance & Zero Fabrication:** Ensure mock/sample records are clearly labeled fictional and never invent real-world facility prices, schedules, or registration statuses.

## Error, Verification & Deliverables
- **Fallback:** When real facility/schedule data is unavailable, render `তথ্য পাওয়া যায়নি` (`Unavailable`) and flag `Needs verification`.
- **Verify:** Run `healthcare-data-verifier` checklist against all touched schemas, mocks, and UI views.
- **Deliverables:** Compliant models/UI and verification audit summary citing `BR-*` rules.
