# Responsive Design Specification — Arogdisha

- **Document Status:** `IN_REVIEW`
- **Reference Viewports:** Desktop `1440px` (content `1240px`) · Tablet `768px` · Mobile `390px`

---

## 1. Breakpoint Strategy

| Breakpoint | Reference Width | Container & Grid | Navigation Pattern |
| --- | --- | --- | --- |
| **Mobile** | `390px` (`< 768px`) | Single-column fluid (`16px` horizontal padding), stacked cards, full-width CTAs | Compact top bar + hamburger trigger → `MobileDrawer` (`51:777`) |
| **Tablet** | `768px` (`768px`–`1023px`) | Centered padded container, 2–4 column category grid (`52:158`), 2-column directory cards (`52:221`) | Compact navbar (`52:158`) with collapsible secondary links |
| **Desktop** | `1440px` (`≥ 1024px`) | `1240px` max-width container (`4:103`), 2–4 column grids, side-by-side detail + sidebar/actions | Full compact navbar with `অন্যান্য সেবা` & `সহায়তা` dropdowns (`11:84`) |

---

## 2. Mobile Parity & Honest Gap Assessment

- **Verified `390px` Mobile Frames (`M01`–`M16`, `51:158`–`51:741`):** Homepage, Hospital, Doctor directory & profile, Clinic directory & details, Blood bank directory, Test directory, Price comparison, Public experiences & detail, Google login, Submit complaint, Pharmacy, Submission confirmation, Emergency contacts.
- **Verified `768px` Tablet Frames (`T01`–`T02`, `52:158`, `52:221`):** Homepage and Clinic directory only.
- **Missing Responsive Frames (To Follow System Grid Rules in Phase 04–05):**
  - `390px` frames for: Hospital visitor guide, Ambulance directory/detail, Global search, Help centre, Contribution hub & category forms, Doctor/Clinic/Blood Bank review forms, Account pages (`/account/*`), and Legal/About pages.
  - `768px` frames for all routes other than `T01` and `T02`.
  - **Admin Portal (`D01`–`D19`):** Designed for `1440px` desktop-first operations; tablet/mobile admin views are not designed in Figma and should use a collapsible sidebar drawer if accessed on smaller viewports.

---

## 3. Touch, Overflow & Table Rules

- Minimum `44×44px` interactive touch targets across mobile and tablet (`NFR-007`).
- Diagnostic test price tables (`21:1015` → `51:537`) stack into comparison cards on `390px` mobile to prevent horizontal scroll clipping.
- Support up to 200% browser text zoom without overlapping buttons or truncated Bengali labels (`AC-033`).

