---
trigger: model_decision
description: Import, export, package boundary, and dependency direction rules for Arogdisha workspaces.
---

# 10 — Import & Export Conventions

## Purpose
Keep dependency graphs clean, prevent circular imports, and make module boundaries explicit.

## Mandatory Requirements
- Use an application's configured alias only for imports within that application. Import shared modules through their declared workspace package name and public export path.
- Resolve workspace packages through npm workspace dependency declarations; do not rely on TypeScript path aliases that bypass package boundaries or emitted package exports.
- Avoid deep relative traversal across workspace roots. Relative imports are appropriate within a package or application when required by its conventions.
- Use `import type` for type-only imports.
- Group imports consistently: external dependencies → declared workspace packages → configured application-internal aliases/relative modules → styles.
- Prefer **named exports** across modules; use default exports only where the selected framework requires them.
- Maintain strict unidirectional dependencies: applications may depend on shared packages; shared packages must never depend on applications; do not create circular workspace dependencies.
- Expose only intentional public APIs through package `exports`; consumers must not import `packages/<name>/src/*` or other private files.

## Prohibited Practices
- Barrel files (`index.ts`) that re-export everything and cause circular dependencies or bloat client bundles.
- Importing server-only modules into client components.

## Verification & Related Docs
- **Check:** Inspect workspace dependency manifests and package exports; detect app-to-app imports, private deep imports, and dependency cycles.
- **Related:** `01-folder-structure.md`, `17-monorepo-boundaries.md`, `03-typescript-types.md`.
