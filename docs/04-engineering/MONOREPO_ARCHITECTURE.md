# Monorepo Architecture Baseline — Arogdisha

- **Status:** Proposed planning baseline for Phase 04B; no workspace tooling or application code is initialized.
- **Authority:** Root [AGENTS.md](../../AGENTS.md) is global governance. `.agents/rules/` defines engineering boundaries.
- **Scope:** Documentation and agent configuration only. This document does not approve dependencies, package creation, database initialization, or backend implementation.

## Proposed Layout

```text
apps/
  web/                 Public website
  admin/               Administration and moderation portal
  api/                 Hono REST API on Cloudflare Workers
  mobile/              React Native and Expo; deferred
packages/
  ui/                  Shared web UI primitives, only if justified
  design-tokens/       Platform-independent design tokens
  contracts/           Shared API contracts, Zod schemas, and DTOs
  database/            Optional server-only database implementation
  auth/                Optional server-only authentication utilities
  utils/               Shared platform-independent utilities
  typescript-config/   Shared TypeScript configurations
  eslint-config/       Shared ESLint configurations
```

The list is a set of candidates, not a package-creation checklist. Phase 04B must validate ownership, consumers, runtime compatibility, and maintenance cost before each workspace is created. Do not scaffold empty packages. The mobile app remains deferred until the owner resumes that track.

## Ownership & Dependency Direction

| Workspace | Owns | May depend on |
| --- | --- | --- |
| `apps/web` | Public routes, public experience, web-specific composition | Approved contracts and justified shared web/platform-neutral packages |
| `apps/admin` | Admin and moderation routes, admin-specific composition | Approved contracts and justified shared web/platform-neutral packages |
| `apps/api` | Hono handlers, service orchestration, Worker runtime and bindings | Contracts and justified server-only packages |
| `apps/mobile` | Native screens and native platform behavior, when authorized | Contracts, platform-independent tokens/utilities; not `packages/ui` |
| `packages/contracts` | Transport DTOs, request/response types, Zod schemas | Runtime-neutral dependencies only |
| `packages/design-tokens` | Platform-independent token values | No applications |
| `packages/utils` | Pure utilities with demonstrated cross-workspace reuse | Other low-level platform-neutral packages only |
| `packages/ui` | Shared web primitives only, after demonstrated reuse | Design tokens and low-level utilities |
| `packages/database`, `packages/auth` | Optional server-only implementations, if extraction is justified | Server-compatible packages only; never frontend apps |
| `packages/typescript-config`, `packages/eslint-config` | Shared configuration, if multiple workspaces need it | Tooling dependencies only |

Applications must never import another application's internal source. Shared code is consumed through declared workspace dependencies and intentional package exports. Shared packages must not import applications. Avoid cycles, private deep imports, and TypeScript path aliases that bypass package boundaries. Keep application-specific UI and behavior inside its owner.

## Tooling & Runtime Constraints

- **npm Workspaces:** Proposed root package manager and workspace model. Phase 04B must confirm supported Node/npm versions, workspace dependency linking, lockfile policy, and package export behavior. Declare dependencies in each consuming workspace; do not copy syntax specific to another package manager.
- **Turborepo:** Proposed task orchestration and cache layer. Define dependency graphs, task inputs/outputs, environment forwarding, and affected-workspace behavior from actual scripts. Cache only deterministic outputs; never cache secrets or private data. Do not create Turbo configuration during Phase 04A.
- **TypeScript:** Strict mode is required. Shared `packages/typescript-config` is a candidate only if multiple workspaces benefit from centrally maintained configs.
- **ESLint:** Shared `packages/eslint-config` is a candidate only if multiple workspaces share a stable lint baseline; app-specific framework rules remain app-owned.
- **Runtime compatibility:** Validate selected web framework/browser APIs, Cloudflare Worker constraints for the API, and platform-neutral code's future React Native compatibility. No Node-only, DOM-only, database, or runtime-binding dependencies in contracts or cross-platform utilities without a platform boundary.
- **Server-only packages:** Database drivers, auth secrets, and API internals stay in `apps/api` or an explicitly server-only package. Verify source dependency graphs and built frontend bundles.

## API Contracts, Environment & Testing

- Web and Admin call backend services through approved HTTP contracts; neither imports database or internal API service code.
- Put shared transport contracts in `packages/contracts` when there are real consumers across workspaces. Contracts do not contain ORM entities, auth implementation, runtime bindings, or UI state.
- Keep design token values platform-independent; map them to web and native presentation separately. Do not share React DOM components with React Native.
- Assign every environment variable to one application/runtime and classify it as public or secret, build-time or runtime. Shared packages do not own secrets.
- Each app owns its framework-specific tests and build. Shared packages own unit/contract tests. Root scripts orchestrate repository-wide checks; Turbo task outputs and dependencies must match the actual task behavior.
- Verification maps changed paths to owning workspaces, includes relevant downstream consumers for shared-package changes, and reports absent/deferred workspaces as `NOT_APPLICABLE`.

## Workspace Instruction Plan

Root `AGENTS.md` remains the global entry point. Add only concise workspace-specific instruction files when those workspaces exist and contain requirements not already covered globally:

- `apps/web/AGENTS.md`, `apps/admin/AGENTS.md`, and `apps/api/AGENTS.md` when each workspace is created.
- `apps/mobile/AGENTS.md` only after the mobile track is explicitly resumed.
- `packages/<name>/AGENTS.md` only for justified shared packages with distinct runtime, export, or test rules.

Do not duplicate root rules across workspaces. Validate actual loading in each client: Antigravity and Codex discover instructions relative to the active workspace/current directory, while Claude Code has its own CLAUDE/AGENTS mode and nested-file behavior. See [.agents/README.md](../../.agents/README.md).

## Unresolved Decisions for Phase 04B

| Decision | Current status | Required resolution |
| --- | --- | --- |
| npm Workspaces and Turborepo versions and compatibility | Proposed | Run setup/build/cache PoCs and record supported Node/npm/Turbo versions. |
| ViNext versus Next.js + OpenNext | Proposed; unvalidated | Complete web-framework and Cloudflare deployment compatibility PoC. |
| Which shared package candidates should exist initially | Unresolved | Create only packages with confirmed ownership and at least one real consumer; validate whether `ui`, `utils`, configs, `database`, and `auth` merit extraction. |
| Contracts package runtime and export strategy | Unresolved | Validate Zod/runtime compatibility and public exports across web, admin, API, and deferred mobile. |
| Worker-compatible database/auth package boundary | Unresolved | Decide whether implementation stays inside `apps/api` or extraction is justified; confirm runtime support and server-only enforcement. |
| Turbo affected-task and remote-cache policy | Unresolved | Define accurate task dependencies, outputs, env forwarding, cache scope, and access controls. |
| Workspace-specific instruction file support | Host-dependent | Confirm current Antigravity, Codex, and Claude Code versions/settings and verify loaded instructions in each workspace. |
| Mobile sharing boundary | Deferred | Revisit only when Phase 06 is resumed; web UI remains separate from native UI. |

Record finalized architecture choices as ADRs under `docs/adr/` during Phase 04B. Until then, these are proposed constraints, not implementation authorization.

## References

- [Phase 04 roadmap](../../PROJECT_ROADMAP.md)
- [Monorepo and folder rules](../../.agents/rules/01-folder-structure.md)
- [Monorepo boundary rules](../../.agents/rules/17-monorepo-boundaries.md)
- [Agent discovery compatibility](../../.agents/README.md)