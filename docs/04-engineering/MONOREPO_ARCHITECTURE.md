# Monorepo Architecture Baseline — Arogdisha

- **Status:** Monorepo implemented with `apps/web`, `apps/admin`, `apps/api` and six packages. ViNext local build/SSR verified; API verified locally (tests, Wrangler dry-run build). Cloudflare deployment, live Google OAuth, and an external Neon database are unverified. Web/Admin are not yet integrated with the API.
- **Authority:** Root [AGENTS.md](../../AGENTS.md) is global governance. `.agents/rules/` defines engineering boundaries.
- **Scope:** Workspace ownership, dependency direction, and runtime boundaries. This document does not authorize frontend-to-API integration, production deployment, or the deferred mobile workspace.

## Implemented Layout

```text
apps/
  web/                 ViNext public website (mock data; 37 routes)
  admin/               ViNext administration and moderation portal (mock data; 35 routes)
  api/                 Hono REST API on Cloudflare Workers (Drizzle, Better Auth, R2)
packages/
  api-client/          Typed HTTP/auth client for the API (not yet consumed by Web/Admin pages)
  contracts/           Shared Zod schemas and inferred DTOs
  design-tokens/       Semantic Tailwind CSS v4 tokens and local fonts
  mock-api/            Contract-validated frontend mock adapter
  ui/                  Shared shadcn/ui web primitives
  utils/               Pure platform-independent utilities
```

Configuration is kept at the repository root rather than extracted into single-purpose config packages. Database and auth code live inside `apps/api` (`src/db`, `src/lib/auth`); no `packages/database` or `packages/auth` exists. `apps/mobile` is not created; the Android track remains deferred. Some declared dependencies are unused (e.g., `@arogdisha/mock-api` is declared by both apps but not imported; see the pre-integration audit).

## Ownership & Dependency Direction

| Workspace | Owns | May depend on |
| --- | --- | --- |
| `apps/web` | Public routes, public experience, web-specific composition | Contracts, api-client, UI, design tokens, utils (mock API until integration) |
| `apps/admin` | Admin and moderation routes, admin-specific composition | Contracts, api-client, UI, design tokens (mock API until integration) |
| `apps/api` | HTTP routes, services, repositories, Drizzle schema/migrations, Better Auth, R2, Worker config | Contracts, utils; server-only deps (Hono, Drizzle, pg, better-auth) stay here |
| `packages/api-client` | Typed HTTP/auth client | Contracts, Better Auth client SDK |
| `packages/contracts` | Transport DTOs, Zod schemas, and inferred types | Zod only; runtime-neutral |
| `packages/utils` | Pure utilities | None |
| `packages/design-tokens` | Semantic globals, CSS tokens, local fonts | CSS/font tooling only |
| `packages/mock-api` | Empty/fictional mock adapters validated by contract schemas | `packages/contracts` |
| `packages/ui` | Reusable shadcn/ui web primitives | React, Base UI, class utilities |

No app-to-app imports are used. Applications consume shared code through named npm workspace dependencies and explicit package exports.

## Tooling & Runtime Constraints

- **npm Workspaces:** Root `package.json` and one `package-lock.json`; supported Node range is `>=24.0.0` and npm is pinned through the package manager field. Each workspace declares its direct dependencies; workspace links use npm's `*` range.
- **Turborepo:** `build` depends on upstream workspace builds and caches `dist/**`; `dev` is persistent and uncached; lint/typecheck/test tasks declare no output files. No remote cache or secret environment forwarding is configured.
- **TypeScript:** Strict mode is required and shared through root `tsconfig.base.json`; no configuration package is needed.
- **ESLint/Prettier:** Root flat ESLint and Prettier configurations are reused by the active app and package scripts. Formatter checks cover maintained source/config files without rewriting historical governance documentation.
- **Runtime compatibility:** ViNext Web/Admin production builds and local SSR previews are verified. The API builds with a Wrangler dry run. Actual Cloudflare deployment (including ViNext on Workers), same-site cookie topology, and future React Native compatibility are unverified.
- **CI:** No CI workflow is configured (`.github/` removed in commit `4e703dd`); `npm run format:check`, `lint`, `typecheck`, `test`, `build` run locally.
- **Server-only packages:** Database drivers, auth secrets, and API internals stay in `apps/api` or an explicitly server-only package. Verify source dependency graphs and built frontend bundles.

## API Contracts, Environment & Testing

- Web and Admin call backend services through approved HTTP contracts (`@arogdisha/api-client`); neither imports database or internal API service code. Web/Admin currently still use local mocks; integration is a separate approved phase.
- Put shared transport contracts in `packages/contracts` when there are real consumers across workspaces. Contracts do not contain ORM entities, auth implementation, runtime bindings, or UI state.
- Keep design token values platform-independent; map them to web and native presentation separately. Do not share React DOM components with React Native.
- Assign every environment variable to one application/runtime and classify it as public or secret, build-time or runtime. Shared packages do not own secrets.
- Each app owns its framework-specific tests and build. Shared packages own unit/contract tests. Root scripts orchestrate repository-wide checks; Turbo task outputs and dependencies must match the actual task behavior.
- Verification maps changed paths to owning workspaces, includes relevant downstream consumers for shared-package changes, and reports absent/deferred workspaces as `NOT_APPLICABLE`.

## Workspace Instruction Plan

Root `AGENTS.md` remains the global entry point. Add only concise workspace-specific instruction files when those workspaces exist and contain requirements not already covered globally:

- `apps/web/AGENTS.md`, `apps/admin/AGENTS.md`, and `apps/api/AGENTS.md` (the workspaces now exist; none has an instruction file yet; backend rules are in `.agents/rules/18` and `19`).
- `apps/mobile/AGENTS.md` only after the mobile track is explicitly resumed (`apps/mobile` does not exist).
- `packages/<name>/AGENTS.md` only for justified shared packages with distinct runtime, export, or test rules.

Do not duplicate root rules across workspaces. Validate actual loading in each client: Antigravity and Codex discover instructions relative to the active workspace/current directory, while Claude Code has its own CLAUDE/AGENTS mode and nested-file behavior. See [.agents/README.md](../../.agents/README.md).

## Deferred Decisions

| Decision | Current status | Required resolution |
| --- | --- | --- |
| ViNext production Cloudflare deployment | Not tested | Validate the deployment adapter and Worker runtime during the deployment phase; do not run a Next.js/OpenNext fallback PoC unless a concrete blocker requires it. |
| Backend/API and server-only database/auth boundaries | Implemented locally in `apps/api` ([ADR-0002](../adr/ADR-0002-backend-stack.md)); no `packages/database`/`packages/auth` | Verify live Google OAuth, external Neon/Hyperdrive, and deployed topology; add lint-enforced import boundaries if the owner approves. |
| Remote Turbo cache | Not configured | Add only if required; define access and secret isolation before enabling it. |
| Workspace-specific instruction file support | Host-dependent | Confirm current Antigravity, Codex, and Claude Code versions/settings and verify loaded instructions in each workspace. |
| Mobile sharing boundary | Deferred | Revisit only when Phase 06 is resumed; native UI remains separate from `packages/ui`. |

See [ADR-0001](../adr/ADR-0001-vinext-web-admin-foundation.md) for the selected ViNext foundation and its validation scope.

## References

- [Phase 04 roadmap](../../PROJECT_ROADMAP.md)
- [Monorepo and folder rules](../../.agents/rules/01-folder-structure.md)
- [Monorepo boundary rules](../../.agents/rules/17-monorepo-boundaries.md)
- [Backend architecture rule](../../.agents/rules/18-backend-architecture.md) and [database rule](../../.agents/rules/19-database-migrations.md)
- [Backend architecture docs](../backend/ARCHITECTURE.md)
- [Agent discovery compatibility](../../.agents/README.md)