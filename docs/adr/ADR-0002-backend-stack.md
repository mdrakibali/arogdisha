# ADR-0002: Backend Stack for the Arogdisha API

- **ADR Identifier:** ADR-0002
- **Title:** Backend Stack for the Arogdisha API (Hono, Drizzle/Neon via Hyperdrive, Better Auth, R2, Cloudflare Workers)
- **Status:** ACCEPTED (implemented locally; deployment unverified)
- **Date:** 2026-12-18

## Context

The Web and Admin apps were built first against mock data and shared Zod contracts. The owner then approved backend architecture and implementation (tracked in [docs/backend/DEVELOPMENT_PROGRESS.md](../backend/DEVELOPMENT_PROGRESS.md)), producing `apps/api` before any frontend-to-API integration. This ADR records the stack choices that are already implemented so future work and agents do not re-decide them. It does not claim anything has been deployed or verified against live external services.

## Decision

- **HTTP API:** Hono with `@hono/zod-openapi` (Zod v4) in `apps/api`, a modular monolith (`modules/<name>/{routes,controller,service,repository,validation}`), mounted under `/api/v1`, OpenAPI served via Scalar.
- **Database:** PostgreSQL (Neon, planned) accessed through Drizzle ORM and `pg`. In Workers the connection goes through a Cloudflare Hyperdrive binding (`HYPERDRIVE`); `DATABASE_URL` is local tooling only. The schema (32 tables) and 3 migrations are generated with drizzle-kit under `apps/api/drizzle`.
- **Authentication:** Better Auth with Google OAuth, Drizzle adapter, cookie sessions plus bearer/JWT for non-cookie clients; roles `User`, `Trusted Contributor`, `Verifier`, `Moderator`, `Admin` with scoped delegations, enforced server-side.
- **Object storage:** Cloudflare R2 via the `R2_BUCKET` Worker binding for admin file uploads.
- **Runtime/hosting:** Cloudflare Workers (`wrangler.jsonc` with `default`, `staging`, `production` environments; secrets via `secrets.required`, never `vars`).
- **Contracts:** `@arogdisha/contracts` is the single source of Zod schemas/DTOs; `@arogdisha/api-client` is the typed client. Success envelope `{success,message,data,meta,timestamp}`; error envelope `{error:{code,message,details}}`.
- **Session topology requirement:** The session cookie is `httpOnly`, `SameSite=Lax`, host-only, `Secure` on HTTPS. Web, Admin, and API **must be deployed on the same site** (same registrable domain, e.g., `arogdisha.org`, `admin.arogdisha.org`, `api.arogdisha.org`) for cookie sessions to work. Cross-site deployment is not supported without a new ADR.

## Alternatives Considered

1. **Cloudflare D1 instead of Neon PostgreSQL:** Rejected in earlier planning for relational/geospatial needs (see [PROJECT_CONTEXT.md](../../PROJECT_CONTEXT.md)); not re-evaluated here.
2. **Other API frameworks (e.g., Next.js route handlers):** Not formally evaluated in a recorded PoC; Hono is the implemented choice.
3. **Cross-site cookies (`SameSite=None`) with separate registrable domains:** Not implemented; the code sets `SameSite=Lax`. Bearer/JWT remains available for non-cookie clients. Re-opening this requires an owner decision and a new ADR.

## Rationale

Per `docs/backend/ARCHITECTURE.md`, Hono, Drizzle, Better Auth, and R2 target Workers (with `nodejs_compat`), Hyperdrive provides Postgres connection pooling at the edge, and one validation library (Zod v4) is shared across contracts, clients, and API. `SameSite=Lax` cookies require a same-site deployment.

## Consequences

- Backend work follows [rule 18](../../.agents/rules/18-backend-architecture.md) and [rule 19](../../.agents/rules/19-database-migrations.md).
- Deployment requires a same-site domain plan, per-environment Hyperdrive/R2 resources (currently `wrangler.jsonc` reuses one Hyperdrive ID and bucket name across environments), and secrets provisioned per environment.
- Complaints were removed from scope by the owner: no route, table, or contract exists.

## Risks

- Live Google OAuth, an external Neon database, Hyperdrive behavior, and the deployed same-site topology have **not** been verified.
- Database tests partly mock `pg.Client`; constraints and migrations are not proven against an isolated real PostgreSQL yet.
- Turnstile middleware exists but is not wired to routes; edge rate limiting is not configured.

## Validation Requirements

Before this decision is treated as deployment-proven: staging deploy per environment, successful Google sign-in and session cookie round trip on the final domains, migrations applied to an isolated then staging Neon database, tests run against real PostgreSQL, and a security review of the deployed configuration.

## Open Owner Decisions

- Response envelope: keep the implemented `{success,message,data,meta,timestamp}` / `{error:{code,message,details}}`, or adopt bilingual `messageBn/messageEn` errors and `{items,page}` lists (requires a coordinated contract change).
- Admin UI language (currently Bengali; an older rule said English).
- Production domain names and whether Web/Admin/API share one registrable domain.
- Data-fetching approach for integration (TanStack Query is not installed).
- Whether to re-add CI (the workflow was removed in commit `4e703dd`).

## Related Documents

- [Backend architecture](../backend/ARCHITECTURE.md), [Authentication](../backend/AUTHENTICATION.md), [Database schema](../backend/DATABASE_SCHEMA.md), [Environment variables](../backend/ENVIRONMENT_VARIABLES.md)
- [ADR-0001](./ADR-0001-vinext-web-admin-foundation.md)
- [PROJECT_CONTEXT.md](../../PROJECT_CONTEXT.md)
- [PROJECT_ROADMAP.md](../../PROJECT_ROADMAP.md)
