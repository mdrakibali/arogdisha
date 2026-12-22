---
trigger: model_decision
description: Hono API layering, module layout, middleware order, authorization placement, response mapping, transactions, logging, abuse protection, and backend test requirements for apps/api.
---

# 18 — Backend Architecture (`apps/api`)

*(Activate when creating or changing anything under `apps/api/`, `packages/contracts/`, or `packages/api-client/`. Full design: [docs/backend/ARCHITECTURE.md](../../docs/backend/ARCHITECTURE.md), [MODULE_MAP.md](../../docs/backend/MODULE_MAP.md).)*

## Purpose
Keep the Hono + Drizzle + Better Auth API consistent, authorization-safe, and contract-faithful before and during frontend integration.

## Mandatory Requirements
- **Layering:** `routes -> controller -> service -> repository`. Each `src/modules/<module>/` holds `<module>.routes.ts` (OpenAPI `createRoute` + router), `<module>.controller.ts` (HTTP only: `c.req.valid`, `sendResponse`), `<module>.service.ts` (business rules, authorization-sensitive decisions, transactions), `<module>.repository.ts` (Drizzle queries only), `<module>.validation.ts` (query/param schemas). Reference: `src/modules/doctors/`, `src/modules/reviews/`. Admin modules live under `src/modules/admin/<area>/` and are mounted by `src/modules/admin/routes.ts`.
- **Handlers:** wrap with `catchAsyncWithDb` (`src/utils/catchAsync.ts`) so a DB connection is opened once per request and closed in `finally`. Throw `ApiError` (`src/utils/apiError.ts`); never return raw errors. Controllers must not contain queries; repositories must not know about HTTP.
- **Middleware order** (`src/app.ts`): `requestId` -> `requestLogger` -> `secureHeaders` -> `corsMiddleware` -> runtime-config validation -> `bodyLimit` on `/api/*` -> `errorHandler` (`app.onError`). Per route: authentication (`optionalAuth`/`requireAuth`) -> `requireRole`/`requirePermission` -> validation -> handler. Do not reorder without updating `apps/api/tests/infra.test.ts`.
- **Authorization lives at the service layer too:** route middleware is necessary but not sufficient. Services must enforce ownership (`assertResourceOwnership`, `src/middleware/ownership.ts`), scoped delegation (`activeDelegationFor`, `delegatedScopeFilter`, `src/middleware/authorization.ts`), account status, and the last-admin guard; never trust an ID from the client for another user's resource. Admin routers must stay behind `requireAuth` plus a role/permission check per route.
- **Public endpoints must assert published state:** every public read (including child collections such as chambers, prices, reviews, blood-bank services) must verify the parent entity is published/approved and not archived or soft-deleted, and must never expose `PENDING`, staged, or `REJECTED` rows.
- **Transactions:** any operation that performs more than one write (price + price history, moderation decision + audit event, staged revision + status, user suspension + session revocation) runs inside one transaction with the audit event written in the same transaction. Use existing helpers (e.g., `updateTestPriceWithHistory`).
- **Response mappers whitelist fields:** build response objects field by field (or with `src/utils/pick.ts`) and parse them with contract schemas; never spread DB rows or return `select()` results directly. Never emit `email`, internal IDs of other users, `deleted_at`, or moderation notes on public routes.
- **Contracts:** request/response DTOs come from `@arogdisha/contracts` only; do not declare parallel types in `apps/api`. When a field is added, change `packages/contracts`, the route schema, the mapper, `packages/api-client`, and tests together (see [rule 06](./06-api-contracts.md)).
- **Env & secrets:** declare bindings in `src/types/env.ts`, validate at the entry boundary (`src/config/env.config.ts`), keep secrets out of `wrangler.jsonc` `vars` (use `secrets.required` and `wrangler secret put`), and keep `.dev.vars`/`.env` untracked. Production-like environments (`staging`, `production`) must have their own Hyperdrive IDs, R2 buckets, and origins; reuse of one database across environments is a defect.
- **Abuse protection for public/authenticated writes:** body size limit, Zod validation, per-user ownership, Cloudflare WAF/rate-limiting rules (edge, not in-memory), and Turnstile (`src/middleware/turnstile.middleware.ts`) on anonymous-reachable or abuse-prone writes. Turnstile and edge rate limits are **not yet wired/verified**; record that gap rather than assuming protection.
- **Logging:** use `src/utils/logger.ts` structured logs with `requestId`; never log request bodies, cookies, `Authorization` headers, OAuth tokens, emails, phone numbers, or NIDs. Error responses expose only `{ error: { code, message, details? } }`; map Postgres error codes (e.g., `23505`) to safe messages in `errorHandler`.
- **Size & naming:** target ~250 lines per file (split services/routes by use case, as in `reviews/review-submission.service.ts`); follow [rule 02](./02-naming-conventions.md) backend suffixes.

## Prohibited Practices
- Importing `drizzle-orm`, `pg`, `hono`, or `better-auth/server` from `apps/web`, `apps/admin`, or any package except `apps/api` (the Better Auth *client* is allowed in `packages/api-client`).
- Authorization decided only by role checks without ownership/scope/status checks in the service.
- Non-transactional multi-write flows; swallowing DB errors; selecting `*` into public responses.
- Adding routes, tables, or contracts for the removed Complaints module.
- Adding a public write route with no validation, body limit, or abuse-protection note.

## Verification & Related Docs
- **Check:** `npm run lint`, `npm run typecheck`, `npm test -w @arogdisha/api` (and `-w @arogdisha/contracts`, `-w @arogdisha/api-client` when contracts change), `npm run build -w @arogdisha/api` (Wrangler dry-run). Every new route needs tests for success, validation error, unauthenticated, wrong role, wrong owner, suspended user, and unpublished-parent cases where applicable. Mock-based tests do not prove DB behavior; see [rule 14](./14-testing-qa.md).
- **Related:** [rule 06](./06-api-contracts.md), [rule 07](./07-security-privacy.md), [rule 19](./19-database-migrations.md), `docs/backend/API_ROUTES.md`, `docs/backend/AUTHORIZATION.md`, `docs/backend/TESTING_STRATEGY.md`, `.agents/skills/backend-api-development/SKILL.md`, `.agents/agents/backend-engineer.md`.
