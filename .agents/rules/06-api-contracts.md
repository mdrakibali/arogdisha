---
trigger: model_decision
description: Shared API contracts, DTOs, frontend/backend service boundaries, and contract validation for Arogdisha workspaces.
---

# 06 — API Contracts & Service Boundaries

## Purpose
Maintain strict frontend-first, API-contract-first decoupling between UI clients, mock APIs, and future backend services.

## Mandatory Requirements
- Define shared `/v1/` request/response contracts once in `packages/contracts` when multiple workspaces consume them; keep an app-local contract local until genuine reuse exists. Validate mock API outputs against the exact same Zod schemas.
- Expose contract modules through intentional package exports; consumers must not reach into another workspace's `src/` or package internals.
- Keep shared contracts runtime-neutral: no database, auth secret, Cloudflare binding, framework, or server-only dependency.
- Use consistent pagination envelopes (`{ items, page, limit, total, hasMore }`) and error envelopes (`{ error: { code, messageBn, messageEn, details? } }`).
- Include `source`, `lastVerifiedAt` (ISO-8601 UTC), and `isStale` on published facility, chamber, price, and blood-bank service payloads.
- Represent missing prices as `null` (`amount: number | null`, `currency: "BDT"`), never `0`; represent missing schedules or optional fields as `null`.
- Include optional `googleMapsUrl` for external directions; never include fabricated `distanceKm` or `etaMinutes` fields.
- Separate public read contracts from authenticated write contracts and Admin moderation contracts.

## Prohibited Practices
- Duplicating API response types across Web and Admin apps.
- Calling database/ORM clients directly from React components or exposing `PENDING` submissions, staged edits, unapproved reviews, or restricted complaints in public read contracts.
- Implementing production backend database/auth endpoints before Phase 08–09 authorization.

## Verification & Related Docs
- **Check:** Contract schema tests validating mock payloads against Zod output schemas.
- **Related:** `docs/02-requirements/API_CONTRACT_OVERVIEW.md`, `docs/04-engineering/MONOREPO_ARCHITECTURE.md`, `.agents/skills/api-contracts/SKILL.md`, `architect.md`.

