# Naming Conventions

- Use `kebab-case` for file and folder paths, `PascalCase` for React components and TypeScript types, and `camelCase` for functions and variables.
- Name reusable hooks `use-*.ts` (e.g., `use-debounced-search.ts`).
- Keep framework-defined route filenames (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`).
- Use descriptive suffixes: `*.type.ts`, `*.validator.ts`, `*.constant.ts`, `*.mock.ts`.
- Suffix Zod schemas with `Schema`, prefix type predicates with `is`, and use `UPPER_SNAKE_CASE` for fixed shared constants.
