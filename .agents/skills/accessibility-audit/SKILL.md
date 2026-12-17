---
name: accessibility-audit
description: Audit and verify WCAG 2.2 Level AA compliance, Bengali Hind Siliguri readability, keyboard navigation, and focus management in Arogdisha. Use when building or reviewing UI components and pages.
---

# Accessibility Audit — Arogdisha

## Activation & Required Inputs
- **Activate when:** Creating, refactoring, or reviewing any Public Website or Admin Portal UI component or page.
- **Inputs:** Target component/route, `docs/03-design/ACCESSIBILITY_GUIDELINES.md`, `DESIGN_QA_CHECKLIST.md`.
- **Authoritative Rules:** `.agents/rules/05-design-system-tokens.md`, `09-components.md`, `16-accessibility-responsive.md`.

## Step-by-Step Execution
1. **Contrast & Non-Color Cues:** Verify ≥ 4.5:1 normal text contrast (`#172B23` on `#FFFFFF`/`#F4F9F5`, `#FFFFFF` on `#064E3B`/`#087F5B`) and ≥ 3:1 large text/icons; pair status colors with Bengali/English text + Lucide icons.
2. **Keyboard & Focus Order:** Test `Tab` / `Shift+Tab`, `Enter` / `Space`, and `Escape` on dropdowns (`11:84`), mobile drawer (`51:777`), modals (`49:165`–`59:222`), and tables. Confirm visible `:focus-visible` rings, skip-to-content link, and modal focus trap/restoration.
3. **Bengali Typography & 200% Zoom:** Verify `Hind Siliguri` renders conjuncts cleanly and 200% browser zoom causes zero overlapping buttons or clipped labels (`AC-033`).
4. **Semantics & Form Associations:** Confirm landmarks (`header`, `nav`, `main`, `aside`, `footer`), single `<h1>`, `aria-label` on icon-only buttons, `<label>` + `aria-describedby` + `aria-live="polite"` on form inputs/errors.
5. **Touch Targets:** Confirm ≥ `44×44px` interactive targets on `390px` mobile and `768px` tablet.

## Error, Verification & Deliverables
- **Fallback:** If a live browser is unavailable during static review, inspect JSX semantics/ARIA/classes and mark runtime contrast/zoom checks as `NOT_APPLICABLE` / `BLOCKED` honestly.
- **Deliverables:** Accessibility findings list (`Severity | File:Line | WCAG Criterion | Fix`) and pass/fail summary.
