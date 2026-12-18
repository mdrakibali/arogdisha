---
trigger: always_on
description: Arogdisha production monorepo layout, workspace ownership, and per-workspace source layout.
---

# 01 — Monorepo & Folder Structure

## Purpose

Define where code belongs in the existing monorepo. Root `AGENTS.md` remains the global governance entry point; this rule defines workspace ownership and source layout.

## Current Repository Layout

```text
apps/
	web/                 Public website (ViNext, mock data until integration)
	admin/               Administration and moderation portal (ViNext, mock data until integration)
	api/                 Hono REST API on Cloudflare Workers (Drizzle, Better Auth, R2)
	mobile/              Not created; React Native / Expo deferred until explicitly resumed
packages/
	api-client/          Typed HTTP/auth client for the API (consumed by Web/Admin at integration)
	contracts/           Shared API contracts, Zod schemas, and DTOs (runtime-neutral)
	design-tokens/       Platform-independent design tokens (`src/globals.css`)
	mock-api/            Contract-validated frontend mock adapters
	ui/                  Shared web UI primitives only
	utils/               Pure, platform-independent utilities
```

`packages/database`, `packages/auth`, `packages/typescript-config`, and `packages/eslint-config` do not exist; database and auth live inside `apps/api` (`src/db`, `src/lib/auth`) and shared TypeScript/ESLint configuration lives at the repository root. Create a new workspace only when it has a real owner and justified reuse; do not create empty packages or duplicate app-specific abstractions.

## Workspace Ownership

- `apps/web` owns public citizen-facing routes and application-specific composition.
- `apps/admin` owns administration and moderation routes and application-specific composition.
- `apps/api` owns HTTP routing, service orchestration, persistence, auth, storage, and Cloudflare Worker configuration (see [rule 18](./18-backend-architecture.md) and [rule 19](./19-database-migrations.md)).
- `apps/mobile`, when authorized, owns native screens and React Native-specific behavior; it does not consume `packages/ui`.
- `packages/contracts` owns transport-level shared request/response contracts, DTOs, and Zod schemas.
- `packages/api-client` owns the typed HTTP client; it depends on `@arogdisha/contracts` and must not contain app UI or server-only code.
- `packages/design-tokens` owns platform-independent token values. Web-specific component styling and native component mappings remain platform adapters.
- `packages/utils` contains small, pure, platform-independent utilities with demonstrated reuse.
- `packages/ui` may contain shared web primitives only; domain-specific pages and admin workflows stay in their owning app.

## Application Layout

- `apps/web` and `apps/admin` use the ViNext App Router layout: `app/` (thin route entry points), `components/`, `constants/`, `lib/`, `mocks/`, `types/`, `validators/`, `actions/`, plus `hooks/` in Web. The `@/*` alias maps to the app root.
- `apps/api` uses `src/{config,db,lib,middleware,modules,routes,types,utils,validators}` with `tests/` and `drizzle/` beside `src/`.

Keep route/page entry points thin, compose application-owned features, and keep framework-specific code inside that application. Keep public static assets with the application that serves them. Keep mock data and mock API adapters out of shared UI components; place them with the owning app or `packages/mock-api`. Do not place business behavior in route entry files.

## Prohibited Practices

- Importing another application's internal source files or reaching into another workspace with relative paths.
- Making a shared package depend on an application, or allowing circular workspace dependencies.
- Importing database implementations, server-only auth, secrets, or API internals into frontend bundles.
- Sharing web UI components with React Native or putting application-specific workflows into generic packages.
- Duplicating API contracts across Web, Admin, API, or Mobile when a shared contract is justified.
- Committing credentials, private field research, or sensitive healthcare/personal data.

## Verification & Related Docs

- **Check:** Inspect workspace ownership and dependency edges; ensure packages expose intentional exports and no cross-app source imports exist.
- **Related:** [Monorepo Architecture](../../docs/04-engineering/MONOREPO_ARCHITECTURE.md), [rule 17](./17-monorepo-boundaries.md), [architect](../agents/architect.md), [codebase-design skill](../skills/codebase-design/SKILL.md).
