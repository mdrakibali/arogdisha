---
name: accessibility-audit
description: Audit and verify WCAG 2.2 Level AA compliance, Bengali Hind Siliguri readability, keyboard navigation, and focus management in Arogdisha. Use when building or reviewing UI components and pages.
---

# Accessibility Audit — Arogdisha

Enforce `docs/03-design/ACCESSIBILITY_GUIDELINES.md` and `.agents/rules/09-components.md`:

1. **Contrast & Color:** Verify ≥ 4.5:1 normal text contrast (`#172B23` on `#FFFFFF`/`#F4F9F5`, `#FFFFFF` on `#064E3B`/`#087F5B`); never rely on color alone for `Verified`, `Stale`, or `Rejected` badges.
2. **Keyboard & Focus:** Verify `Tab` / `Shift+Tab`, `Enter` / `Space`, `Escape` closing for dropdowns/modals, visible `:focus-visible` rings, skip-to-content link, and modal focus trapping/restoration.
3. **Bengali & Zoom:** Verify `Hind Siliguri` rendering without broken conjuncts and zero clipping/overlap at 200% browser zoom (`AC-033`).
4. **Semantics & Labels:** Verify landmarks (`header`, `nav`, `main`, `aside`, `footer`), single `<h1>`, `aria-label` on all icon-only controls, `<label>` + `aria-describedby` on form fields, and `aria-live="polite"` error announcements.
5. **Touch Targets:** Verify ≥ `44×44px` interactive targets on `390px` mobile and `768px` tablet.
