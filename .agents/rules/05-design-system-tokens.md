---
trigger: model_decision
description: Arogdisha design tokens and platform-specific presentation boundaries.
---

# 05 — Design System & Semantic Tokens

## Purpose
Preserve visual consistency with Figma Page 1 (`0:1`) and `docs/03-design/DESIGN_SYSTEM.md` using centralized semantic tokens.

## Mandatory Requirements
- Define and consume centralized semantic CSS variables (`packages/design-tokens/src/globals.css`):
  - `--primary`: `#064E3B` (brand primary, Admin sidebar)
  - `--action`: `#087F5B` (primary CTAs, active accents)
  - `--accent`: `#DDF4E7` (soft emerald highlights/badges)
  - `--background`: `#FFFFFF` · `--muted`: `#F4F9F5`
  - `--foreground`: `#172B23` · `--muted-foreground`: `#52635B`
  - `--border`: `#DCE5DF`
- Use light-first semantic tokens (`bg-background`, `text-foreground`, `bg-primary`, `border-border`); dark mode is not part of Release `1.0`.
- Configure `Baloo Da 2` for Bengali UI/content and `Manrope` for English UI/Admin metadata.
- Render the `arogdisha` logo (`62:239`) with complete pin+arrow icon and lowercase wordmark together (`#064E3B` on light, `#FFFFFF` on dark).
- Use `lucide-react` for all icons and `shadcn/ui` for primitives.

## Prohibited Practices
- Hardcoding repeated hex color values inside components instead of semantic Tailwind/CSS token classes.
- Modifying `globals.css` tokens for one-off component tweaks or inventing dark-mode palettes.
- Substituting custom inline SVGs where a Lucide icon exists, or altering logo proportions.

## Verification & Related Docs
- **Check:** Inspect CSS/components for raw hex literals; compare rendered colors and fonts against `DESIGN_SYSTEM.md`.
- **Related:** `docs/03-design/DESIGN_SYSTEM.md`, `09-components.md`, `.agents/skills/figma-to-arogdisha/SKILL.md`.

