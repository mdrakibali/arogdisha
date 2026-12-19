---
trigger: always_on
description: Workspace ownership, dependency direction, runtime isolation, npm/Turborepo, contracts, environment ownership, and monorepo validation.
---

# 17 — Monorepo Architecture & Workspace Boundaries

*(Applies to the current monorepo: `apps/{web,admin,api}` and `packages/{api-client,contracts,design-tokens,mock-api,ui,utils}`.)*

## Workspace Ownership & Dependencies

- Applications own executable entry points and application-specific behavior. Shared packages own only stable capabilities genuinely reused across applications.
- Applications may depend on shared packages; shared packages must not depend on applications. Applications must never import another application's internal source files.
- Prevent cycles in the workspace dependency graph. A dependency must be declared in the consuming workspace manifest, not hidden behind a path alias or relative traversal.
- Expose shared code through deliberate package exports. Do not use deep imports to package internals or another workspace's `src/` files.
- Do not create a package solely to match a proposed directory tree. Keep single-consumer code local until extraction has clear ownership and value.

## Platform & Runtime Boundaries

- Keep Web and Admin on approved API contracts; they must not access the database implementation or private API service modules.
- Keep Cloudflare Worker bindings, database drivers, secrets, and server-only auth in `apps/api` or a justified server-only package. If a `packages/database` or `packages/auth` package is introduced, mark and enforce its server-only boundary using tooling supported by its consumers.
- Frontend applications must never import server-only packages, database clients, credentials, or internal moderation services. Verify both source dependency graphs and built frontend bundles.
- Keep `packages/contracts`, `packages/design-tokens`, and `packages/utils` platform-neutral where intended. Avoid Node-only or browser-only APIs in code shared with the Worker or future mobile app.
- `packages/ui` is web-only. React Native/Expo components remain in `apps/mobile` or a separately justified native package; do not share web primitives with native code.

## npm Workspaces & Turborepo

- Use one root npm workspace manifest and lockfile. Declare each workspace's dependencies in its own manifest and use npm's supported workspace linking behavior; do not assume Yarn/pnpm-only dependency protocol syntax.
- Keep root scripts limited to repository-wide orchestration and common quality gates. Application scripts own framework-specific dev, test, typecheck, and build commands.
- Model task dependencies, outputs, and cacheability explicitly in Turborepo. Build tasks must depend on prerequisite workspace builds where required; lint/typecheck/test tasks should declare their inputs and outputs accurately.
- Never cache credentials, private data, or nondeterministic external responses. Review remote-cache access and environment forwarding before enabling shared cache infrastructure.
- Enforcement tooling is thin: `eslint.config.mjs` has no `no-restricted-imports` rules yet, so boundaries are verified by review/grep. Adding the built-in rule needs no new dependency; any new lint plugin needs owner approval.

## Contracts & Environment Ownership

- Define cross-workspace HTTP DTOs and Zod schemas once in `packages/contracts` when justified by actual consumers. Keep contracts transport-focused and free of ORM entities, auth implementation, runtime bindings, and app UI types.
- API handlers, mock API adapters, and clients validate at their respective trust boundaries against the same approved contract surface.
- Every environment variable belongs to a specific app/runtime and is explicitly classified as public or secret, build-time or runtime. Shared packages do not own deployment secrets.
- Never expose API/database/auth credentials through frontend env prefixes, serialized config, logs, source maps, or generated bundles.

## Scope-Aware Validation

- Determine affected workspaces from changed paths and dependency edges before selecting checks. Run affected workspace checks and relevant downstream checks; use repository-wide Turbo checks when the change affects shared tooling, contracts, root configuration, or multiple workspace graphs.
- Validate no cross-app source imports, no private package deep imports, no dependency cycles, and no server-only dependency reachable from frontend entry points.
- Run an application-specific build only when that application exists. Report absent workspaces (e.g., `apps/mobile`) as `NOT_APPLICABLE`, not `PASS`.

## Related Documents

- [Monorepo Architecture Baseline](../../docs/04-engineering/MONOREPO_ARCHITECTURE.md)
- [Folder Structure](./01-folder-structure.md)
- [Imports & Exports](./10-imports-exports.md)
- [Testing & QA](./14-testing-qa.md)
- [Backend Architecture](./18-backend-architecture.md)
- [Database & Migrations](./19-database-migrations.md)