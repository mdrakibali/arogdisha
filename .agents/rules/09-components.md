---
trigger: model_decision
description: Application-specific React components, justified shared web primitives, and client/server boundaries.
---

# 09 — React Component Architecture

## Purpose
Keep React/Next/ViNext components modular, server-first, fast, and maintainable.

## Mandatory Requirements
- Target a maximum of **approximately 250 physical lines per handwritten source file**; split larger pages/forms into cohesive child components (document justified exceptions).
- Define **one primary component per handwritten file**; never nest independent component declarations inside another component.
- Keep framework route entries server-compatible where supported; place client directives only on interactive leaf components when required by the selected framework.
- Reuse `@arogdisha/ui` primitives (`components/ui/*`) and common form components (`components/common/*`), Lucide icons, and ViNext `next/link` / `next/image` shims (`apps/*/tsconfig.json`) for internal navigation and media.
- Keep shared UI web-specific and limited to genuinely reused primitives. Public and admin workflows stay app-owned; React Native components remain separate.
- Implement explicit loading, empty, stale-data, and error states (`22:1548`) for every async view.

## Prohibited Practices
- Marking entire page layouts `"use client"` when only a filter bar or button needs interactivity.
- Duplicating cards, badges, tables, or modal patterns across routes.
- Embedding business/healthcare datasets inside JSX files.

## Verification & Related Docs
- **Check:** Line-count check (`<= 250`), `"use client"` boundary audit, and `reviewer` inspection.
- **Related:** `05-design-system-tokens.md`, `16-accessibility-responsive.md`, `.agents/skills/vercel-react-best-practices/SKILL.md`.
