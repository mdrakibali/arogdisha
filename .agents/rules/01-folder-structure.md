---
trigger: always_on
description: Arogdisha production monorepo layout, workspace ownership, and Phase 04B scaffolding boundaries.
---

# 01 — Monorepo & Folder Structure

*(Architecture baseline for Phase 04B+; no workspace implementation is authorized in Phase 04A.)*

## Purpose

Define the repository-level layout without assuming that every proposed application or shared package must exist. Root `AGENTS.md` remains the global governance entry point; this rule defines where implementation belongs after Phase 04B approval.

## Proposed Repository Layout

```text
apps/
	web/                 Public website
	admin/               Administration and moderation portal
	api/                 Hono REST API on Cloudflare Workers
	mobile/              React Native / Expo; deferred until explicitly resumed
packages/
	contracts/           Shared API contracts, Zod schemas, and DTOs
	design-tokens/       Platform-independent design tokens
	utils/               Pure, platform-independent utilities
	ui/                  Shared web UI primitives only
	database/            Optional server-only database implementation
	auth/                Optional server-only auth utilities, if justified
	typescript-config/   Shared TypeScript configurations
	eslint-config/       Shared ESLint configurations
```

This is a planning baseline, not a requirement to create every directory. Validate each candidate's ownership, consumers, runtime, and maintenance cost during Phase 04B. Create a workspace/package only when it has a real owner and justified reuse; do not create empty packages or duplicate app-specific abstractions. `apps/mobile` remains deferred per `PROJECT_ROADMAP.md`.

## Workspace Ownership

- `apps/web` owns public citizen-facing routes and application-specific composition.
- `apps/admin` owns administration and moderation routes and application-specific composition.
- `apps/api` owns HTTP handlers, service orchestration, and Cloudflare Worker runtime configuration.
- `apps/mobile`, when authorized, owns native screens and React Native-specific behavior; it does not consume `packages/ui`.
- `packages/contracts` owns transport-level shared request/response contracts, DTOs, and Zod schemas when multiple clients or API code need them.
- `packages/design-tokens` owns platform-independent token values. Web-specific component styling and native component mappings remain platform adapters.
- `packages/utils` contains small, pure, platform-independent utilities with demonstrated reuse.
- `packages/ui` may contain shared web primitives only; domain-specific pages and admin workflows stay in their owning app.
- `packages/database` and `packages/auth` are optional server-only candidates. Add them only when extraction improves ownership or reuse; otherwise keep the implementation inside `apps/api`.
- `packages/typescript-config` and `packages/eslint-config` are candidates for shared configuration after multiple workspaces need the same maintained configuration.

## Application Layout

Each application chooses its framework-required route and source layout during Phase 04B PoCs. Keep route/page entry points thin, compose application-owned features, and keep framework-specific code inside that application. Do not prescribe a universal `src/`, `app/`, `components/`, or alias layout before the framework PoCs select the actual application structure.

Keep public static assets with the application that serves them. Keep mock data and mock API adapters out of shared UI components; place them with the owning app or a justified test-support package. Do not place business behavior in route entry files.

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
