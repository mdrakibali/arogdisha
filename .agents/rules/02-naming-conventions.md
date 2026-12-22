---
trigger: model_decision
description: Naming conventions for Arogdisha TypeScript, React, domain, and workspace code.
---

# 02 — Naming Conventions

## Purpose
Ensure predictable, searchable file and symbol names across the Arogdisha monorepo.

## Mandatory Requirements
- Use `kebab-case` for all file and directory names (e.g., `chamber-schedule-card.tsx`, `use-doctor-filters.ts`).
- Keep framework-required route filenames (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`).
- Use `PascalCase` for React components and TypeScript types (`DoctorProfile`, `ChamberSchedule`).
- Use `camelCase` for functions, methods, and local variables.
- Use descriptive category suffixes: `*.type.ts`, `*.validator.ts`, `*.constant.ts`, `*.mock.ts`, and `use-*.ts` for hooks.
- In `apps/api`, name files by role: `*.routes.ts`, `*.controller.ts`, `*.service.ts`, `*.repository.ts`, `*.validation.ts`, `*.middleware.ts` inside `modules/<module>/`. Some existing API utility files use camelCase (`apiResponse.ts`, `catchAsync.ts`); new files use `kebab-case`.
- Suffix Zod schemas with `Schema` (e.g., `DoctorContributionSchema`), prefix type predicates with `is` (e.g., `isVerifiedRecord`), and use `UPPER_SNAKE_CASE` for fixed shared constants (`THAKURGAON_UPAZILAS`).

## Prohibited Practices
- Mixing `camelCase` or `PascalCase` into file paths (except framework conventions if required).
- Generic filenames like `utils2.ts`, `helpers.ts` with mixed unrelated concerns, or `types.ts` dumping all domains together.

## Verification & Related Docs
- **Check:** Review `git status` and new symbol names against the suffix and casing rules above.
- **Related:** `01-folder-structure.md`, `03-typescript-types.md`.
