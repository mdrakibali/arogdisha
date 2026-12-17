# 01 — Monorepo & Folder Structure

*(Applies when application engineering begins in Phase 04B+)*

## Purpose
Enforce clean separation of concerns across apps, shared packages, and feature modules so UI components remain decoupled from data and server internals.

## Mandatory Requirements
- Separate route entries (`app/`), generated primitives (`components/ui/`), domain components (`components/`), shared types (`types/`), hooks (`hooks/`), pure utilities (`lib/`), constants (`constants/`), Zod schemas (`validators/`), and mock datasets (`mocks/`).
- Keep route entries (`page.tsx`, `layout.tsx`) thin—compose domain components without embedding business logic or mock arrays.
- Isolate shared contracts, Zod schemas, and domain types in dedicated shared modules/packages so Web and Admin never duplicate them.
- Store static public assets in `public/`.

## Prohibited Practices
- Putting domain types, mock healthcare records, or API fetch logic directly inside UI component files.
- Importing backend/database modules or Admin-only modules into the Public Website bundle.
- Committing private field-research files or credentials inside the repository.

## Good vs. Bad Example
- **Good:** `src/app/(public)/doctors/page.tsx` composes `DoctorDirectoryView`, which reads types from `@/types/doctor.type` and data via `@/hooks/use-doctors`.
- **Bad:** `doctors/page.tsx` defines `interface Doctor` inline, embeds a hardcoded array of 10 doctors, and formats dates inline.

## Verification & Related Docs
- **Check:** Inspect directory placement and verify zero business/mock data in `components/` or `app/`.
- **Related:** `architect.md`, `.agents/skills/codebase-design/SKILL.md`.
