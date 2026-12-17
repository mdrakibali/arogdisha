# Figma Design Inventory — Arogdisha

- **Document Status:** `IN_REVIEW`
- **Source:** [Figma — Arogdish (`ewARX3sibODOaRUj6nbbR4`, Page 1 `0:1`)](https://www.figma.com/design/ewARX3sibODOaRUj6nbbR4/Arogdish)

---

## 1. Page 1 Section Overview

| Section ID | Section Name | Frame Count | Scope & Notes |
| --- | --- | --- | --- |
| `48:183` | `01 — Home & Hospital` | 3 | `4:103` Homepage, `16:81` Thakurgaon 250-bed Hospital, `21:116` Visitor Guide |
| `48:184` | `02 — Doctors` | 4 | `21:375` Directory, `21:515` Profile, `44:163` & `44:301` Record previews |
| `48:185` | `03 — Clinics, Diagnostics & Test Prices` | 12 | `21:647` Directory, `21:785` Details, `44:439`/`44:579` Previews, `21:898` Test directory, `21:1015` Price comparison + 6 test selection states (`49:200`–`49:725`) |
| `48:186` | `04 — Blood Bank` | 4 | `21:1333` Directory, `21:1448` Details, `44:719` & `44:842` Record previews |
| `48:187` | `05 — Pharmacy` | 3 | `21:1121` Directory, `21:1235` Details, `44:965` Record preview |
| `48:188` | `06 — Ambulance & Emergency` | 3 | `21:1546` Ambulance directory, `21:1664` Ambulance details, `21:2015` Emergency contacts |
| `48:189` | `07 — Search & Citizen Help` | 17 | `21:1762` Global search, `21:2124` Help centre, `21:2244` Complaint guidance, `21:2329` Info correction, `21:2422` Contribution hub, plus category/state frames (`56:188`–`77:2067`) |
| `48:190` | `08 — Public Experiences & Complaints` | 12 | `39:130` Feed, `44:1099` Detail, `45:176`/`45:257` Previews, `39:251` Google login, `21:2519` Complaint/experience form, `55:158`–`55:507` Review forms & login gates |
| `48:191` | `09 — Google Login & Account` | 19 | `22:129`–`22:528` Account pages, `53:157` Complaint submitted, `68:1288` Signed-in home, `69:1428`–`69:2296` Populated/edit/withdraw states, `75:1562`/`75:1642` |
| `48:192` | `10 — About, Support & App Download` | 10 | `22:630`–`22:1456` About, How it works, Transparency, Contact, FAQ, Android download (`22:1087`, `22:1186` — *deferred*), Privacy, Terms, Medical disclaimer |
| `48:193` | `11 — UI States & Handoff` | 33 | `11:84` Navbar dropdowns, `22:1548` Reusable UI states, `18:138` Data/photo notes, `49:150`–`59:222` Prototype overlays, `62:239` Brand identity, `63:1276`–`63:1745` Select dropdowns |
| `51:157` | `12 — Responsive Website / Mobile 390` | 17 | `51:158`–`51:741` (`M01`–`M16`) + `51:777` Mobile menu overlay |
| `52:157` | `13 — Tablet Website / 768 · initial layouts` | 2 | `52:158` (`T01` Homepage) and `52:221` (`T02` Clinic directory) only |
| `52:256` | `14 — Android Native App / initial flow` | 7 | `52:257`–`52:549` (`A01`–`A07`) — **Deferred per roadmap amendment** |
| `52:586` | `15 — Admin & Moderation / Operations workspace` | 20 | `52:587`–`62:1699` (`D01`–`D19` + `59:329` Doctor 3rd chamber state) |

---

## 2. Key Desktop & Admin Frame Reference

- **Public Core (`1440px`):** `4:103` (Home), `16:81` (Hospital), `21:116` (Visitor Guide), `21:375` (Doctors), `21:515` (Doctor Profile), `21:647` (Clinics/Diagnostics), `21:785` (Diagnostic Detail), `21:898` (Medical Tests), `21:1015` (Test Price Comparison), `21:1333` (Blood Banks), `21:1448` (Blood Bank Detail), `21:1121` (Pharmacies), `21:1235` (Pharmacy Detail), `21:1546` (Ambulances), `21:1664` (Ambulance Detail), `21:2015` (Emergency Contacts), `21:1762` (Search).
- **Help, Contributions & Reviews (`1440px`):** `21:2124` (Help), `21:2244` (Complaint Guidance), `21:2329` (Correction), `21:2422` (Contribute Hub), `56:188`–`77:2067` (Category & multi-service/multi-chamber contribution states), `39:130` (Experiences/Complaints), `21:2519` (Submit Complaint), `55:158` / `55:291` / `55:421` (Doctor/Clinic/Blood Bank Review forms).
- **Account (`1440px`):** `22:129` (Profile), `22:228` (My Reviews), `22:428` (My Complaints), `22:328` (My Contributions), `22:528` (Settings), `69:1428`–`69:2174` (Populated/Edit/Withdraw/Resubmit states).
- **Admin (`1440px`):** `52:587` (`D01` Overview), `52:621` (`D02` Clinics), `52:671` (`D03` Verification), `52:710` (`D04` Ratings & Reviews), `52:752` (`D05` Moderation Detail), `52:792` (`D06` Audit Log), `57:1089` (`D07` Doctors), `57:1241` (`D08` Doctor/Chamber Editor), `57:1413` (`D09` Blood Banks), `57:1565` (`D10` Pharmacies & Ambulance), `57:1716` (`D11` New Submissions), `57:1866` (`D12` Clinic Editor), `57:2002` (`D13` Blood Bank Editor), `57:2274` (`D14` Test Prices), `57:2426` (`D15` Public Complaints), `57:2138` (`D16` Service Editor), `57:2576` (`D17` Contribution Review), `57:2688` (`D18` Test Price Editor), `59:329` (3rd Chamber state), `62:1699` (`D19` Contributors & Permissions).

---

## 3. Missing, Incomplete, or Residual Design States (Honest Audit)

1. **Tablet (`768px`) Coverage Gap:** Only 2 frames exist (`T01` Homepage `52:158`, `T02` Clinic Directory `52:221`); all other public, account, and admin tablet layouts must follow responsive grid rules in [RESPONSIVE_DESIGN.md](./RESPONSIVE_DESIGN.md).
2. **Mobile (`390px`) Coverage Gap:** `M01`–`M16` cover core public discovery and complaint/login flows, but dedicated `390px` frames are missing for Ambulance directory/detail, Help centre, Contribution category forms, My Contributions/Reviews/Profile account pages, About/Legal pages, and all Admin screens (Admin is desktop-first).
3. **Residual / Superseded Visual States:**
   - `22:1548` contains a *"No location permission / লোকেশন অনুমতি নেই"* card, and `18:138` mentions *"Map geometry is schematic"*; per reconciled requirements (`BR-037`), embedded maps and GPS prompts are excluded in favor of external Google Maps links.
   - `22:1087` (`36 — Android download`) and `22:1186` (`37 — APK installation guide`) + Section `14` (`52:256`) represent the **deferred** Android track.
   - `68:2384` (`Contribution — Trusted contributor request`) exists in Figma, while `D19` (`62:1699`) shows "Pending access requests" and "Invite a trusted verifier". The exact self-service vs. invite-only workflow for `Trusted Contributor` / `Verifier` onboarding should be confirmed before Phase 04 implementation.

