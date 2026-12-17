---
name: figma-to-arogdisha
description: Implement or update Arogdisha React/Next/ViNext routes and components from Figma Page 1 while enforcing .agents/rules/, Phase 03 design tokens, shadcn/ui primitives, and healthcare data boundaries. Use when translating a Figma frame or flow into Arogdisha UI.
---

# Figma to Arogdisha

Follow `.agents/rules/` as the authoritative source of truth (especially `09-components.md` and `13-healthcare-data-moderation.md`).

## 1. Load Context & Companion Skills

1. Read `AGENTS.md`, `docs/03-design/DESIGN_SYSTEM.md`, `docs/03-design/ROUTE_MAP.md`, and `docs/03-design/FIGMA_HANDOFF.md`.
2. Load companion skills as needed:
   - [shadcn](../shadcn/SKILL.md) for UI primitives and `lucide-react` icons.
   - [frontend-design](../frontend-design/SKILL.md) for layout polish (never override Arogdisha semantic tokens).
   - [vercel-react-best-practices](../vercel-react-best-practices/SKILL.md) for `"use client"` leaf boundaries and rendering performance.
   - [web-perf](../web-perf/SKILL.md) and [codebase-design](../codebase-design/SKILL.md) for asset budgets and module boundaries.

## 2. Inspect Figma Safely

1. Load the `figma-design-to-code` skill prerequisite before calling `get_design_context`.
2. Inspect the target node from `docs/03-design/DESIGN_INVENTORY.md` using `get_metadata` (for large frames), `get_design_context`, `get_variable_defs`, and `get_screenshot`.
3. Map Figma styles strictly to Arogdisha's centralized semantic tokens (`#064E3B`, `#087F5B`, `#DDF4E7`, `#FFFFFF`, `#F4F9F5`, `#172B23`, `#52635B`, `#DCE5DF`) and typography (`Hind Siliguri` for Bengali, `Manrope` for English).
4. **Visual-vs-Functional Boundary (`FIGMA_HANDOFF.md`):**
   - Never hardcode illustrative sample data, AI placeholder photos (`18:138`), or residual location-permission/map states (`22:1548`, `BR-037`).
   - Do not implement deferred Android frames (`52:256`, `22:1087`, `22:1186`).
   - If a tablet (`768px`) or secondary mobile (`390px`) frame is missing in Figma, derive it from `docs/03-design/RESPONSIVE_DESIGN.md` and report assumptions.

## 3. Verify Before Completing

- Verify `1440px` (`1240px` container), `768px`, and `390px` layouts, keyboard focus, Bengali labels, and loading/empty/error/stale states.
- Confirm file line counts (`<= 250` lines), zero `any`, and passing lint/typecheck/tests.
