# Components and Accessibility

- Target a maximum of **approximately 250 physical lines per handwritten source file**; split larger layouts into cohesive child components and document justified exceptions.
- Define one primary component per handwritten file; never nest independent component definitions inside another component.
- Keep route entries server-compatible and place `"use client"` only on interactive leaf components; avoid unnecessary `useEffect` calls and re-renders.
- Reuse `shadcn/ui` primitives and `lucide-react` icons; do not duplicate UI primitives, domain cards, or business logic.
- Use centralized semantic CSS tokens (`globals.css`) and light-first colors from `docs/03-design/DESIGN_SYSTEM.md`; never hardcode repeated hex values in components.
- Support `1440px` (max `1240px` container), `768px`, and `390px` viewports, `44×44px` minimum touch targets, keyboard navigation (`Tab`, `Enter`, `Escape`), `:focus-visible` rings, `aria-label`s on icon buttons, 200% zoom, and WCAG 2.2 Level AA contrast.
- Implement explicit loading, empty, stale-data, and error states (`22:1548`).
