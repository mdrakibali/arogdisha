# Imports and Exports

- Use `@/` path aliases for imports inside `src/`; avoid deep `../` traversal imports inside application source.
- Keep `next/*` imports on compatibility paths mapped by the configured framework.
- Use `import type` for type-only imports and follow consistent import grouping (external packages, `@/` internal modules, relative/styles).
- Prefer named exports across application modules; restrict `export default` to framework-required route/layout/config files.
