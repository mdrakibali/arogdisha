---
name: api-contracts
description: Design and validate Arogdisha TypeScript and Zod API contracts, response envelopes, pagination, mock API parity, and contract-vs-API drift. Use when creating or updating shared types, Zod schemas, api-client methods, or mock API handlers.
---

# API Contracts — Arogdisha

## Activation & Required Inputs
- **Activate when:** Creating or modifying shared API types, Zod schemas, or mock API handlers (`packages/contracts`, `packages/api-client`, `packages/mock-api`).
- **Inputs:** `docs/02-requirements/API_CONTRACT_OVERVIEW.md`, `DOMAIN_MODEL.md`, and affected `FR-*` / `BR-*`.
- **Authoritative Rules:** `.agents/rules/03-typescript-types.md`, `04-validation-zod.md`, `06-api-contracts.md`, `13-healthcare-data-moderation.md`.

## Step-by-Step Execution
1. **Define Schemas First:** Author Zod schemas in `packages/contracts/src/validators/<domain>.validator.ts` and infer TypeScript types with `z.infer` (never duplicate types manually).
2. **Apply the Implemented Envelopes:** Routes are `/api/v1/...`; success is `{ success, message, data, meta?, timestamp }` with paginated `meta { page, limit, total, totalPages, hasMore }`; errors are `{ error: { code, message, details? } }` (see rule 06). A bilingual `messageBn/messageEn` error or `{ items, page }` list shape is an **open owner decision**: do not introduce it unilaterally.
3. **Enforce Domain Invariants:**
   - Nullable pricing: `amount: z.number().nonnegative().nullable()` (never `0` for unknown prices).
   - Freshness metadata: `source`, `lastVerifiedAt` (ISO-8601 UTC), `isStale`.
   - Directions: `googleMapsUrl` only (no `distanceKm` or `etaMinutes`).
4. **Separate Public vs. Restricted Payloads:** Exclude `PENDING` submissions, staged revisions, unapproved reviews, and contributor PII from public read contracts. (The Complaints module is removed from current scope; there is no complaint contract.)
5. **Validate Mock Parity:** Pass all mock API responses through the exact same Zod output schemas used by production clients.
6. **Verify Drift:** For each changed route, compare the route's response schema in `apps/api/src/modules/*/*.routes.ts`, the contract schema, the `packages/api-client/src` method, and the app-local view-model type (`apps/web/types`, `apps/admin/types`). Flag exact-name or semantic duplicates of contract types and mocks that no longer parse with the contract schema.

## Example (Price Field)
- **Good:** `price: { amount: null, currency: "BDT", unit: "per test" }`
- **Bad:** `price: 0` or `distanceKm: 1.4`

## Error, Verification & Deliverables
- **Fallback:** If a requirement field is ambiguous, mark it optional/nullable in the draft contract and flag in `API_CONTRACT_OVERVIEW.md`.
- **Verify:** Run `npm test -w @arogdisha/contracts -w @arogdisha/api-client -w @arogdisha/mock-api` and Zod unit tests for valid, invalid, null-price, and public-vs-restricted payload cases.
- **Deliverables:** Updated `*.validator.ts`, `*.type.ts`, mock handler, and passing contract tests.
