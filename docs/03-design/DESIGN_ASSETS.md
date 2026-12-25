# Design Assets & Media Governance — Arogdisha

- **Document Status:** `IN_REVIEW`
- **Figma Provenance Ref:** `18:138` (`Design handoff — data and photography`) & `62:239` (`Brand identity — Arogdisha`)

---

## 1. Brand Logo (`62:239`)

- **Mark:** Location-care pin+arrow symbol + custom lowercase English wordmark `arogdisha`.
- **Variants:**
  - Light surface: `#064E3B` emerald mark + wordmark.
  - Dark surface (e.g., Admin sidebar): `#FFFFFF` white mark + wordmark.
- **Usage Rules:** Always render the icon and wordmark together; preserve original proportions; export as clean SVG for Web/Admin in Phase 04.

---

## 2. Photography & Illustrative Asset Status (Honest Audit from `18:138`)

Per Figma frame `18:138` (*Data & photography notes*):
- **Illustrative AI Images Only:** All AI-generated doctor portraits, hospital photos, and laboratory images in Figma are **illustrative placeholders**, not photographs of real professionals or facilities.
- **Doctor Avatars:** Doctor initials replace AI portraits of named individuals to avoid misrepresentation.
- **Unverified Assets Gate:** All placeholder images must be replaced with consented, authentic, or clearly labeled generic civic healthcare illustrations before public pilot publication (Phase 11).

### Current assets (2026-12-25)

- **Illustrations:** 26 original SVG drawings in `apps/web/public/illustrations/`, listed in `apps/web/constants/illustration.constant.ts`. The recurring characters are Disha (the guide), a grandmother and her grandson. They decorate banners, guide steps and empty states. They never stand in for a named doctor or facility photo in a list.
- **Hospital photo:** `images/places/thakurgaon-sadar-hospital-gate.webp`. Photo by Anup Sadi, 2015, Wikimedia Commons, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Cropped. The credit must stay visible next to the photo. An uploaded hospital photo replaces it.
- **Doctors without a photo:** initials from `DoctorAvatar`.
- **Unused AI photos:** the older files in `images/home`, `images/auth`, `images/blood-banks`, `images/clinics` and `images/hospitals` are no longer referenced. Removing them needs the owner's approval.

---

## 3. Data Provenance Note (`18:138`)

- Figma sample screens reference DGHS facility registry IDs (`1681`, `25508`, `30297`, `26544`, `32145`, `32365`), Doclist BD doctor entries, and Social Bangla pharmacy listings for layout realism only.
- **Registry listing does not establish current licensing, pricing, or service availability**—all production data must undergo Phase 07/11 verification.

---

## 4. Iconography & Fonts

- **Icons:** `lucide-react` (Lucide icon set).
- **Fonts:** `Hind Siliguri` (Bengali) and `Manrope` (English), loaded via self-hosted or optimized font delivery in Phase 04–05 (`NFR-005`, `NFR-022`).

