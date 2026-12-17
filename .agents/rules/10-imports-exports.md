# 10 — Import & Export Conventions

## Purpose
Keep dependency graphs clean, prevent circular imports, and make module boundaries explicit.

## Mandatory Requirements
- Use `@/` path aliases for internal `src/` imports; avoid deep `../` relative traversal inside application source (tooling/config files may use relative paths).
- Use `import type` for type-only imports.
- Group imports consistently: external packages → `@/` internal modules → relative/styles.
- Prefer **named exports** across all application modules (`export function DoctorCard`); restrict `export default` to framework-required route/layout/config files (`page.tsx`, `layout.tsx`, `next.config.ts`).
- Maintain strict unidirectional dependencies (apps → shared packages → utilities; never circular).

## Prohibited Practices
- Barrel files (`index.ts`) that re-export everything and cause circular dependencies or bloat client bundles.
- Importing server-only modules into client components.

## Verification & Related Docs
- **Check:** ESLint import rules, grep for `../..` inside `src/`, and circular dependency checks.
- **Related:** `01-folder-structure.md`, `03-typescript-types.md`.
