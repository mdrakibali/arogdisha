---
trigger: model_decision
description: Bengali-first accessibility, responsive behavior, and application-specific UI verification.
---

# 16 — Accessibility & Responsive Behavior

## Purpose
Guarantee WCAG 2.2 Level AA compliance, Bengali readability, and responsive parity across `1440px` desktop, `768px` tablet, and `390px` mobile.

## Mandatory Requirements
- Meet WCAG 2.2 AA contrast (≥ 4.5:1 normal text, ≥ 3:1 large text/UI icons); never convey status (`Verified`, `Stale`, `Rejected`) by color alone.
- Support full keyboard navigation (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Escape`), visible `:focus-visible` rings, skip-to-content links, and modal focus trapping/restoration.
- Render Bengali in `Baloo Da 2` (and English in `Manrope`, see [rule 05](./05-design-system-tokens.md)) with proper Unicode normalization and zero clipping/overlap at **200% browser zoom** (`AC-033`).
- Provide semantic HTML landmarks (`header`, `nav`, `main`, `aside`, `footer`), single `<h1>` per page, `aria-label` on icon-only buttons, and `44×44px` minimum touch targets.
- Follow `docs/03-design/RESPONSIVE_DESIGN.md` for `1440px` (`1240px` max container), `768px`, and `390px` (stacking price tables into cards on mobile).

## Prohibited Practices
- Clickable `<div>`/`<span>` elements without keyboard/ARIA semantics, missing form labels, or horizontal overflow on `390px` mobile.

## Verification & Related Docs
- **Check:** `.agents/skills/accessibility-audit/SKILL.md` + `docs/03-design/DESIGN_QA_CHECKLIST.md`.
- **Related:** `docs/03-design/ACCESSIBILITY_GUIDELINES.md`, `docs/03-design/RESPONSIVE_DESIGN.md`.

