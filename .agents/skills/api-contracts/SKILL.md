---
name: api-contracts
description: Design and validate Arogdisha frontend-first TypeScript and Zod API contracts, envelopes, pagination, and mock API parity. Use when creating or updating shared types, Zod schemas, or mock API handlers.
---

# API Contracts — Arogdisha

## Activation & Required Inputs
- **Activate when:** Creating or modifying shared API types, Zod schemas, or mock API handlers in Phase 04B+.
- **Inputs:** `docs/02-requirements/API_CONTRACT_OVERVIEW.md`, `DOMAIN_MODEL.md`, and affected `FR-*` / `BR-*`.
- **Authoritative Rules:** `.agents/rules/03-typescript-types.md`, `04-validation-zod.md`, `06-api-contracts.md`, `13-healthcare-data-moderation.md`.

## Step-by-Step Execution
1. **Define Schemas First:** Author Zod schemas in `validators/<domain>.validator.ts` and infer TypeScript types with `z.infer` (never duplicate types manually).
2. **Apply Standard Envelopes:** Use `/v1/` conceptual routes, list pagination (`{ items, page, limit, total, hasMore }`), and error envelope (`{ error: { code, messageBn, messageEn, details? } }`).
3. **Enforce Domain Invariants:**
   - Nullable pricing: `amount: z.number().nonnegative().nullable()` (never `0` for unknown prices).
   - Freshness metadata: `source`, `lastVerifiedAt` (ISO-8601 UTC), `isStale`.
   - Directions: `googleMapsUrl` only (no `distanceKm` or `etaMinutes`).
4. **Separate Public vs. Restricted Payloads:** Exclude `PENDING` submissions, staged revisions, unapproved reviews, restricted complaints, and contributor PII from public read contracts.
5. **Validate Mock Parity:** Pass all mock API responses through the exact same Zod output schemas used by production clients.

## Example (Price Field)
- **Good:** `price: { amount: null, currency: "BDT", unit: "per test" }`
- **Bad:** `price: 0` or `distanceKm: 1.4`

## Error, Verification & Deliverables
- **Fallback:** If a requirement field is ambiguous, mark it optional/nullable in the draft contract and flag in `API_CONTRACT_OVERVIEW.md`.
- **Verify:** Run Zod unit tests for valid, invalid, null-price, and public-vs-restricted payload cases.
- **Deliverables:** Updated `*.validator.ts`, `*.type.ts`, mock handler, and passing contract tests.
