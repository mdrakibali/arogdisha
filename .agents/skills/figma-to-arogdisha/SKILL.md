---
name: figma-to-arogdisha
description: Implement or update Arogdisha React/Next/ViNext routes and components from Figma Page 1 while enforcing .agents/rules/, Phase 03 design tokens, shadcn/ui primitives, and healthcare data boundaries. Use when translating a Figma frame or flow into Arogdisha UI.
---

# Figma to Arogdisha

## Activation & Required Inputs
- **Activate when:** Translating any Figma Page 1 (`0:1`) frame, flow, or component into Arogdisha Web or Admin UI.
- **Inputs:** Target route (`docs/03-design/ROUTE_MAP.md`), Figma node ID (`docs/03-design/DESIGN_INVENTORY.md`), and handoff notes (`docs/03-design/FIGMA_HANDOFF.md`).
- **Authoritative Rules:** `.agents/rules/05-design-system-tokens.md`, `09-components.md`, `13-healthcare-data-moderation.md`, `16-accessibility-responsive.md`.

## Step-by-Step Execution
1. **Load Context & Companion Skills:** Read `AGENTS.md`, `docs/03-design/DESIGN_SYSTEM.md`, `ROUTE_MAP.md`, and `FIGMA_HANDOFF.md`. Load `shadcn`, `frontend-design`, `vercel-react-best-practices`, `web-perf`, and `accessibility-audit` as needed.
2. **Inspect Figma Safely:** Load the `figma-design-to-code` prerequisite before calling `get_design_context`. Inspect large frames with `get_metadata`, then `get_design_context`, `get_variable_defs`, and `get_screenshot`.
3. **Map Tokens & Primitives:** Map all colors/surfaces to centralized semantic tokens (`#064E3B`, `#087F5B`, `#DDF4E7`, `#FFFFFF`, `#F4F9F5`, `#172B23`, `#52635B`, `#DCE5DF`) and typography (`Hind Siliguri`, `Manrope`). Reuse `shadcn/ui` primitives (`@arogdisha/ui/components/ui/*`), `lucide-react` icons, and ViNext `next/image` (`Image`) + `next/link` (`Link`) via `apps/*/tsconfig.json` shims.
4. **Forms & Validation:** Use `useActionForm` (`useActionState` + `useTransition`) from `@arogdisha/ui/hooks/use-action-form`, `FormActionState` + `createValidationErrorState` from `@arogdisha/ui/lib/form-data`, Zod `safeParse`, and `@arogdisha/ui/components/common/*` (`FormInput`, `FormTextarea`, `FormSelect`, `FormCheckbox`, `FormAlert`, `SubmitButton`) for all Web and Admin forms.
5. **Enforce Boundaries:** Keep route files thin; place `"use client"` only on interactive leaves; keep each file ≤ ~250 lines; separate types, constants, validators, and mocks. Never hardcode sample data, AI placeholder photos (`18:138`), or excluded residual states (`22:1548` location-permission card, `BR-037`).

## Error & Fallback Handling
- If a tablet (`768px`) or secondary mobile (`390px`) frame is missing in Figma, derive the layout from `docs/03-design/RESPONSIVE_DESIGN.md` and document the assumption.
- If a Figma node is inaccessible or contradicts `BUSINESS_RULES.md`, stop and report the gap instead of guessing.

## Verification & Deliverables
- **Verify:** Check `1440px` (`1240px` container), `768px`, and `390px` layouts, keyboard focus, Bengali labels, loading/empty/error/stale states, line counts, and lint/typecheck/tests.
- **Deliverables:** Scoped UI components, separated types/mocks, and handoff summary noting Figma node IDs and any responsive assumptions.
