---
trigger: model_decision
description: Strict TypeScript type safety, contracts, and type organization across Arogdisha workspaces.
---

# 03 — Strict TypeScript & Type Organization

## Purpose
Guarantee compile-time type safety and prevent runtime surprises from unvalidated data.

## Mandatory Requirements
- Enforce strict TypeScript (`strict: true`); never use `any`, `@ts-ignore`, or `@ts-expect-error` without a documented upstream issue.
- Type unchecked external inputs (API responses, URL params, form payloads, JSON) as `unknown` and narrow with Zod `safeParse` or an `is*` type predicate.
- Prefer `type` over `interface` by default; use `interface` only when declaration merging or `extends` inheritance is genuinely required.
- Keep shared domain and API contract types in `types/<domain>.type.ts`; never duplicate domain types across components.
- Use discriminated unions for async/UI states (e.g., `{ status: "loading" } | { status: "empty" } | { status: "error"; messageBn: string } | { status: "ready"; data: T }`).
- Use named `function` declarations for exported components, hooks, and utilities.

## Prohibited Practices
- Casting `as unknown as TargetType` to bypass type checking.
- Declaring reusable component prop types or domain contracts inline inside UI component files.

## Verification & Related Docs
- **Check:** `npm run typecheck` (when configured) and grep for `: any`, `as any`, `@ts-ignore`.
- **Related:** `04-validation-zod.md`, `06-api-contracts.md`.
