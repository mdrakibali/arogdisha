# User Flows — Arogdisha

- **Document Status:** `IN_REVIEW`
- **Visual Reference:** Figma Page 1 sections `48:183`–`52:586`

---

## 1. Anonymous Public Discovery & External Directions

1. **Hospital & Wayfinding Flow:** `/` (`4:103`) → Hospital card → `/hospitals` (`16:81`) → `/hospital-guide` (`21:116`) for plain-Bengali OPD & counter steps.
2. **Doctor Multi-Chamber Flow:** `/doctors` (`21:375`) → Filter by controlled specialty (`63:1276`) / upazila (`63:1592`) → `/doctors/[slug]` (`21:515`) → Inspect independent chambers (days, slots, fees, contacts, `last_verified_at`, verification history) → Click **Directions** (opens external Google Maps; no embedded map or distance/ETA).
3. **Diagnostic Test Price Comparison Flow:** `/tests` (`21:898`) or `/test-prices` (`21:1015`) → Select test (`49:200`–`49:725`) → Compare facility prices in BDT with unit, source, and verification date (`Unavailable` if missing, never `0`).
4. **Blood Bank & Ambulance Flow:** `/blood-banks` (`21:1333`) → `/blood-banks/[slug]` (`21:1448`) showing transfusion services, tests, and service fees with non-sale notice; `/ambulances` (`21:1546`) → `/ambulances/[slug]` (`21:1664`) or `/emergency` (`21:2015`) for one-tap `tel:` calls.

---

## 2. Google-Authenticated Contribution & Lifecycle Flow

1. **Auth Gate:** Guest clicks **Contribute** (`21:2422`) or **Suggest Correction** (`21:2329`) or contextual edit (`68:2129`, `68:2251`) → Prompted with Google Sign-In (`49:181` / `59:222` / `68:1733`).
2. **6 Top-Level Categories:** User selects `Doctor`, `Clinic/Diagnostic`, `Blood Bank`, `Pharmacy`, `Ambulance`, or `Corrections` (`56:188`–`68:1983`). Chamber schedules (`68:2251`) and clinic services/fees (`68:2129`) are edited contextually from the parent entity.
3. **Staged Revision:** Submission enters `PENDING` (`49:173` / `59:214`); **current published record remains unchanged** until approved.
4. **Track, Edit, Withdraw & Resubmit:** `/account/contributions` (`69:1428`) → View details (`69:1553`) → Edit & resubmit (`69:1678`) or Withdraw (`53:269` → `69:1803`).

---

## 3. Ratings/Reviews vs. Separate Complaint Flow

- **Public Review:** Entity detail (Doctor / Clinic / Blood Bank) → Google sign-in (`55:247`/`55:377`/`55:507`) → Star rating (`60:275`) + text (`55:158`/`55:291`/`55:421`) → Confirmation (`59:206`) → Enters `D04` Ratings & Reviews queue; only `APPROVED` reviews affect public rating averages.
- **Citizen Complaint:** `/submit-complaint` (`21:2519` / `51:652`) → Google sign-in (`39:251`) → Confidential submission (`53:157` / `51:719`) → Enters restricted `D15` Public Complaints queue (never published as public review).

---

## 4. Admin & Moderation Workflow

1. **Triage:** Admin/Moderator opens `D01` (`52:587`) → Selects queue: New Submissions (`D11` → `D17`), Ratings & Reviews (`D04` → `D05`), Public Complaints (`D15`), or Record Verification (`D03`).
2. **Verify & Publish:** Inspect evidence, redact accidental PII, record decision + reason (`AuditEvent` in `D06`), and publish or update via entity editors (`D08`, `D12`, `D13`, `D14`, `D16`, `D18`).
3. **Delegation (`D19` `62:1699`):** Admin invites or revokes `Trusted Verifier` / `Trusted Contributor` scoped by category and Thakurgaon upazila.

