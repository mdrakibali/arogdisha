# Design System Specification — Arogdisha (আরোগদিশা)

- **Document Status:** `IN_REVIEW` (Verified against Figma `Page 1` variables on `4:103` and `52:587`)
- **Stack Target (Phase 04+):** Tailwind CSS v4, `shadcn/ui`, Lucide Icons *(No CSS or component code is authored in Phase 03)*

---

## 1. Semantic Color Tokens (Light-First)

Verified via Figma `get_variable_defs` on `4:103` (`01 — Homepage / Desktop`) and `52:587` (`D01 — Overview / Desktop`):

| Token | Hex Value | Usage |
| --- | --- | --- |
| `--primary` | `#064E3B` | Brand primary, headings/logo on light surfaces, Admin sidebar background, primary emphasis |
| `--action` | `#087F5B` | Primary CTA buttons, active links, interactive focus/action accents |
| `--accent` | `#DDF4E7` | Soft emerald tint for badges, category highlights, callouts, and active subtle fills |
| `--background` | `#FFFFFF` | Primary page and card canvas |
| `--muted` | `#F4F9F5` | Secondary section backgrounds, subtle table headers, input/card surfaces |
| `--foreground` | `#172B23` | Primary body copy and high-contrast text |
| `--muted-foreground` | `#52635B` | Secondary labels, timestamps, metadata, captions |
| `--border` | `#DCE5DF` | Card borders, dividers, input outlines, table separators |

- **Theme Polarity:** Light-first semantic tokens only; dark mode is not part of Release `1.0`.
- **Contrast Discipline:** `#172B23` on `#FFFFFF` and `#FFFFFF` on `#064E3B` / `#087F5B` must maintain ≥ 4.5:1 for normal text and ≥ 3:1 for large text/UI icons (`NFR-008`).

---

## 2. Typography Hierarchy

| Language / Role | Font Family | Usage Notes |
| --- | --- | --- |
| **Bengali UI & Content** | `Hind Siliguri` | Primary interface language across public pages, headings, cards, buttons, and Bengali forms |
| **English UI & Metadata** | `Manrope` | Brand wordmark context, Admin workspace (`D01`–`D19`), test codes, numbers, and bilingual labels |

- **Scale & Hierarchy (Observed across `4:103`, `52:158`, `51:158`, `52:587`):**
  - Hero / Page Display (`H1`): Bold display scale with generous line-height for Bengali conjuncts (*juktakkhor*).
  - Section Heading (`H2`) / Card Title (`H3`): Clear weight separation (`600`–`700`) in `#064E3B` or `#172B23`.
  - Body Copy: Readable base size (`16px` equivalent on web) with relaxed line-height to support 200% browser zoom (`AC-033`).
  - Metadata / Timestamps / Disclaimers: `#52635B` (`--muted-foreground`) with clear source and `last_verified_at` badges.

---

## 3. Layout, Breakpoints & Shell Architecture

| Reference | Width | Content Container | Shell Pattern |
| --- | --- | --- | --- |
| **Desktop** | `1440px` | `1240px` max-width centered | Compact top navbar (public) / `240px`–`260px` primary emerald (`#064E3B`) left sidebar + top utility bar (admin) |
| **Tablet** | `768px` | Fluid padded container | Compact top navbar (`52:158` / `52:221`), 2–4 column responsive grids |
| **Mobile** | `390px` | Single-column padded | Compact top bar + full-screen mobile menu overlay (`51:777`) |

- **Spacing & Radius:** Clean `4px`/`8px` spatial rhythm, generous card padding, `1px solid #DCE5DF` card borders, and rounded corners (`8px`–`12px` cards/inputs, `8px` buttons, pill badges).

---

## 4. Brand Identity & Iconography

- **Logo (`62:239`):** Location-care pin+arrow symbol paired with custom lowercase English wordmark `arogdisha`.
  - Use the complete icon and wordmark together; preserve original proportions.
  - `#064E3B` emerald on light surfaces; `#FFFFFF` white on dark (`#064E3B`) surfaces (e.g., Admin sidebar).
- **Icons:** **Lucide** icon set across category tiles, navigation, verification badges, and admin sidebar items.
- **UI Primitives:** **shadcn/ui** component patterns (buttons, inputs, selects, dialogs/overlays, badges, tables, tabs, cards).

