---
name: api-contracts
description: Design and validate Arogdisha frontend-first TypeScript and Zod API contracts, envelopes, pagination, and mock API parity. Use when creating or updating shared types, Zod schemas, or mock API handlers.
---

# API Contracts — Arogdisha

Enforce `.agents/rules/03-typescript-types.md`, `04-validation-zod.md`, and `docs/02-requirements/API_CONTRACT_OVERVIEW.md`:

1. **Envelope & Pagination:** Use consistent `/v1/` contract shapes with `{ items, page, limit, total, hasMore }` for lists and `{ error: { code, messageBn, messageEn, details? } }` for errors (never expose stack traces).
2. **Nullable Prices & Schedules:** Represent missing prices or schedules as `null` (`amount: number | null`, currency `"BDT"`), never `0` or placeholder strings.
3. **Verification & Freshness:** Include `source`, `lastVerifiedAt` (ISO-8601 UTC), and `isStale` on published directory/price/schedule payloads.
4. **Directions Without Fabrication:** Include optional `googleMapsUrl` on facility/chamber addresses; never add fabricated distance or ETA fields.
5. **Public vs. Restricted Separation:** Public read contracts must never expose `PENDING` submissions, staged edits, unapproved reviews, restricted complaints, or contributor PII.
6. **Mock Parity:** Ensure mock API responses pass the exact same Zod output schemas used by frontend consumers.
