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
| **Bengali UI & Content** | `Baloo Da 2` | Primary interface language across public pages, headings, cards, buttons, and Bengali forms |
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

## 4. Global CSS Architecture & Base Behavior (`packages/design-tokens/src/globals.css`)

- **Three Conceptual Layers:**
  1. **Brand Palette (`:root`):** Approved Arogdisha hex palette (`#064E3B`, `#087F5B`, `#DDF4E7`, `#FFFFFF`, `#F4F9F5`, `#172B23`, `#52635B`, `#DCE5DF`) plus supporting status/scrollbar/shadow tokens.
  2. **Semantic Light Theme (`:root, .light`):** Maps semantic tokens (`background`, `foreground`, `card`, `popover`, `primary`, `secondary`, `muted`, `accent`, `accent-foreground`, `action`, `destructive`, `border`, `input`, `ring`, `heading`, `link`, `success`, `warning`, `info`, `status-verified`/`pending`/`stale`/`rejected`, `chart-1`–`5`, `sidebar-*`, `scrollbar-*`) with `color-scheme: light`.
  3. **Reserved Dark Hook (`.dark`):** Reserved as a future extension point only; no dark palette is invented for Release `1.0`.
- **Per-App CSS Entry:** `apps/web/app/globals.css` and `apps/admin/app/globals.css` each import `@arogdisha/design-tokens/globals.css` and declare `@source "../../../packages/ui/src";` + `@source "../";` so shared tokens remain decoupled from applications.
- **Base & Scrollbar Rules (`@layer base`):**
  - `overflow-x: clip`, `scroll-padding-top: 4.5rem`, `scrollbar-gutter: stable`, `antialiased` body text, accessible `:focus-visible` ring, `::selection` highlight, responsive media defaults, and `prefers-reduced-motion: reduce` support.
  - Thin styled scrollbars on `html` and `[data-sidebar="content"]` (`scrollbar-width: thin` for Firefox + `::-webkit-scrollbar` for WebKit).
  - Reusable `.container` utility (`max-width: 1240px`, centered, `1rem` → `1.5rem` → `2rem` horizontal padding).

---

## 5. Brand Identity, Primitives & Common Form Components

- **Logo (`62:239`):** Location-care pin+arrow symbol paired with custom lowercase English wordmark `arogdisha` (`#064E3B` on light, `#FFFFFF` on dark).
- **Primitives (`packages/ui/src/components/ui/` — `base-nova` / `@base-ui/react` + Lucide):**
  - `Button` (`default`, `action`, `secondary`, `outline`, `ghost`, `destructive`, `link`; sizes `sm`, `default`, `lg`, `icon`; `loading` spinner + `render` link composition). Web link buttons use `apps/web/components/shared/link-button.tsx`, which opens site pages without a reload.
  - 28 reusable primitives: `Accordion`, `AlertDialog`, `Avatar`, `Badge`, `Breadcrumb`, `Button`, `Card`, `Checkbox`, `Command`, `Dialog`, `DropdownMenu`, `Field`, `Input`, `InputGroup`, `Label`, `NavigationMenu`, `Popover`, `RadioGroup`, `Select`, `Separator`, `Sheet`, `Sidebar`, `Skeleton`, `Switch`, `Table`, `Tabs`, `Textarea`, `Tooltip`.
- **Common Form Components (`packages/ui/src/components/common/`):**
  - `FormInput`, `FormTextarea`, `FormSelect`, `FormCheckbox`, `FormAlert`, and `SubmitButton` sharing types in `packages/ui/src/types/form.type.ts` and error/ARIA helpers (`resolveFieldError`, `buildFieldDescribedBy`, `extractFormStrings`) in `packages/ui/src/lib/form-data.ts`.
  - Import from apps via `@arogdisha/ui/components/ui/button` and `@arogdisha/ui/components/common/form-input`.

```tsx
import { Button } from "@arogdisha/ui/components/ui/button"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
```

