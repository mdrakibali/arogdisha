---
trigger: model_decision
description: Zod validation at app, API, and shared contract trust boundaries.
---

# 04 — Zod Validation

## Purpose
Enforce consistent, boundary-safe input and contract validation in both client forms and server handlers.

## Mandatory Requirements
- Validate all structured user inputs, query parameters, and API payloads using Zod schemas. Shared schemas live in `packages/contracts/src/validators/<domain>.validator.ts`; API query/param schemas live beside their module (`apps/api/src/modules/<module>/<module>.validation.ts`, `apps/api/src/validators/common.validator.ts`); app-local form schemas live in `apps/<app>/validators/`.
- Use `safeParse` at unchecked trust boundaries and infer TypeScript types with `z.infer<typeof ...Schema>`.
- Enforce server-side Zod validation on **every** mutation (contributions, corrections, reviews, admin edits), even when validated on the client.
- Enforce nullable pricing (`z.number().nonnegative().nullable()`)—never coerce missing prices to `0`.
- Enforce controlled enum/taxonomy schemas for doctor specialties, Thakurgaon upazilas, and the 6 contribution categories (`doctor`, `clinic_diagnostic`, `blood_bank`, `pharmacy`, `ambulance`, `corrections`).
- Associate validation errors programmatically with form fields (`aria-describedby` + `aria-live="polite"`) in plain Bengali (both Web and the current Admin UI, whose validators and `<html lang="bn">` are Bengali; an English Admin is an open owner decision), using `useActionForm` (`useActionState` + `useTransition`), `FormActionState`, and `createValidationErrorState` from `@arogdisha/ui`.

## Prohibited Practices
- Trusting client-only validation on mutations or skipping `safeParse` on URL search params.
- Accepting free-text specialty strings or blood-sale fields in schemas.

## Verification & Related Docs
- **Check:** Unit tests covering valid, invalid, null-price, and boundary payloads for every `*Schema`.
- **Related:** `03-typescript-types.md`, `06-api-contracts.md`, `.agents/skills/api-contracts/SKILL.md`.
