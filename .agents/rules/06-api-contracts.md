---
trigger: model_decision
description: Shared API contracts, DTOs, response envelopes, frontend/backend service boundaries, and contract validation for Arogdisha workspaces.
---

# 06 — API Contracts & Service Boundaries

## Purpose
Keep one contract surface between UI clients (`@arogdisha/api-client`, mock adapters) and the Hono API (`apps/api`) so Web, Admin, and API never drift.

## Mandatory Requirements
- Define shared `/api/v1/` request/response schemas once in `packages/contracts/src/{types,validators,constants}` when multiple workspaces consume them; keep an app-local contract local until genuine reuse exists. Validate mock API outputs against the exact same Zod schemas.
- Expose contract modules through intentional package exports; consumers must not reach into another workspace's `src/` or package internals.
- Keep shared contracts runtime-neutral: no database, auth secret, Cloudflare binding, framework, or server-only dependency.
- **Current implemented envelope (the contract until the owner decides otherwise):**
  - Success: `{ success: true, message, data, meta?, timestamp }` built by `sendResponse` / `sendPaginatedResponse` in `apps/api/src/utils/apiResponse.ts`.
  - Paginated lists: `data` is the array and `meta` is `{ page, limit, total, totalPages, hasMore }` (`PaginationMetaSchema`, `packages/contracts/src/validators/common.validator.ts`); `limit` is capped at 100 (`apps/api/src/utils/paginate.ts`).
  - Error: `{ error: { code, message, details? } }` (`ApiErrorResponseSchema`, `packages/contracts/src/validators/error.validator.ts`), where `message` is Bengali user-safe text and `details` is a field-to-message record.
- **Open owner decision:** a bilingual `{ messageBn, messageEn }` error shape and an `{ items, page, ... }` list shape were proposed in earlier requirements but are **not implemented** anywhere. Do not silently switch either shape in code or docs; a change requires an owner decision and a coordinated update of `packages/contracts`, `apps/api`, `packages/api-client`, tests, and `docs/backend/API_CONTRACTS.md`.
- Include `source`, `lastVerifiedAt` (ISO-8601 UTC), and `isStale` on published facility, chamber, price, and blood-bank service payloads.
- Represent missing prices as `null` (`amount: number | null`, `currency: "BDT"`), never `0`; represent missing schedules or optional fields as `null`.
- Include optional `googleMapsUrl` for external directions; never include fabricated `distanceKm` or `etaMinutes` fields.
- Separate public read contracts from authenticated write contracts and Admin moderation contracts.
- Every route declares request and response schemas (OpenAPI via `@hono/zod-openapi`) using contract schemas; response mappers whitelist fields (see [rule 18](./18-backend-architecture.md)).

## Prohibited Practices
- Duplicating API response types across Web and Admin apps. App-local view-models must be derived from contract types through mappers, not redeclared.
- Calling database/ORM clients directly from React components or exposing `PENDING` submissions, staged edits, or unapproved reviews in public read contracts.
- Changing an envelope or field shape on one side only (API, contracts, api-client, mocks).
- Adding a Complaints route, table, or contract: the Complaints module is **removed from current scope** and must not be re-introduced without an owner decision.

## Verification & Related Docs
- **Check:** Contract schema tests validating mock payloads and API responses against Zod output schemas; `npm test -w @arogdisha/contracts`, `-w @arogdisha/api-client`, `-w @arogdisha/api`.
- **Related:** `docs/backend/API_CONTRACTS.md`, `docs/backend/API_ROUTES.md`, `docs/backend/FRONTEND_API_MAPPING.md`, `docs/02-requirements/API_CONTRACT_OVERVIEW.md`, `docs/04-engineering/MONOREPO_ARCHITECTURE.md`, `.agents/skills/api-contracts/SKILL.md`, `architect.md`.
