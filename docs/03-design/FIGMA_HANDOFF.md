# Figma Engineering Handoff — Arogdisha

- **Document Status:** `IN_REVIEW`
- **Figma Source:** [Arogdish — Page 1 (`0:1`)](https://www.figma.com/design/ewARX3sibODOaRUj6nbbR4/Arogdish)

---

## 1. Visual-vs-Functional Boundary

Figma Page 1 is the **visual and structural source of truth**, not a literal database or runtime specification:
- **Sample Records & Counts:** Preview frames (`44:163`–`44:965`, `59:233`, `59:274`, `D01` `52:587`) contain illustrative/fictional or registry-seeded examples. Do **not** hardcode sample doctor names, prices, or counts into production UI.
- **Residual Screens Excluded by Reconciled Requirements:**
  - Embedded map geometry (`18:138`) and "No location permission" state (`22:1548`) are superseded by external Google Maps direction links (`BR-037`).
  - Android Download (`22:1087`), APK Install Guide (`22:1186`), and Section `14` Android Native App (`52:256`) are **deferred** per the proposed roadmap amendment.
- **Functional Rules Always Govern:** Approved-only review averages (`BR-035`), staged revisions preserving live records (`BR-033`), no blood sales (`BR-030`), and strict PII/medical-record exclusion (`NFR-013`).

---

## 2. Prototype Overlays & Interactive States (`48:193`)

| Overlay Frame ID | Name | Trigger Context |
| --- | --- | --- |
| `49:150` | `Prototype overlay — Other services` | Navbar `অন্যান্য সেবা` dropdown |
| `49:157` | `Prototype overlay — Help` | Navbar `সহায়তা` dropdown |
| `49:165` | `Prototype overlay — Report post` | Flag/report button on public experience (`39:130`, `44:1099`) |
| `49:173` | `Prototype overlay — Submission accepted` | Correction / submission confirmation |
| `49:181` | `Prototype overlay — Sign in to submit` | Guest triggers review/correction/complaint |
| `49:192` | `Prototype overlay — Report accepted` | Confirmation after reporting a post |
| `53:269` | `Prototype overlay — Withdraw confirmation` | Withdraw action in My Contributions (`69:1428`) |
| `59:206` | `Prototype overlay — Review submitted` | Doctor/Clinic/Blood Bank review submit |
| `59:214` | `Prototype overlay — Contribution submitted` | New contribution submit |
| `59:222` | `Prototype overlay — Contribution Google sign-in` | Guest triggers Contribute |

---

## 3. Unresolved Handoff Questions (To Confirm Before Phase 04/05)

1. **Trusted Contributor Onboarding:** `68:2384` shows a self-service *Trusted contributor request* form, while `D19` (`62:1699`) shows both *Pending access requests* and *Invite a trusted verifier*. Confirm whether `Trusted Contributor` / `Verifier` onboarding supports self-request + admin approval, invite-only, or both.
2. **Institution Representative Role:** `D19` (`62:1699`) lists *Institution representative*; confirm whether this maps to `Trusted Contributor` scoped to a single claimed facility in Release `1.0`.
3. **Missing Responsive Frames:** Confirm that Phase 05 Web implementation may derive missing `768px` tablet and secondary `390px` mobile layouts from [RESPONSIVE_DESIGN.md](./RESPONSIVE_DESIGN.md) without waiting for new Figma frames.

