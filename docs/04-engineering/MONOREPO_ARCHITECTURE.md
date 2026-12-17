# Monorepo Architecture Baseline — Arogdisha

- **Status:** Phase 04B foundation implemented; ViNext local build and SSR runtime verified.
- **Authority:** Root [AGENTS.md](../../AGENTS.md) is global governance. `.agents/rules/` defines engineering boundaries.
- **Scope:** Web/Admin frontend foundation only. This does not authorize product-page implementation, backend/API services, databases, production deployment, or the deferred mobile workspace.

## Implemented Layout

```text
apps/
  web/                 ViNext public website
  admin/               ViNext administration and moderation portal
packages/
  ui/                  Shared shadcn/ui web primitives
  design-tokens/       Semantic Tailwind CSS v4 tokens and local fonts
  contracts/           Shared Zod schemas and inferred DTOs
  mock-api/            Contract-validated frontend mock adapter
```

Each package has active consumers: both apps use the shared UI, design tokens, and mock adapter; the mock adapter validates through the shared contracts package. Configuration is kept at the repository root rather than extracted into single-purpose config packages. `apps/api`, `apps/mobile`, database/auth, and utility packages are not created; the API/backend and Android tracks remain in their designated later phases.

## Ownership & Dependency Direction

| Workspace | Owns | May depend on |
| --- | --- | --- |
| `apps/web` | Public routes, public experience, web-specific composition | Mock API, UI, design tokens |
| `apps/admin` | Admin and moderation routes, admin-specific composition | Mock API, UI, design tokens |
| `packages/contracts` | Transport DTOs, Zod schemas, and inferred types | Zod only; runtime-neutral |
| `packages/design-tokens` | Semantic globals, CSS tokens, local fonts | CSS/font tooling only |
| `packages/mock-api` | Empty/fictional mock adapters validated by contract schemas | `packages/contracts` |
| `packages/ui` | Reusable shadcn/ui web primitives | React, Base UI, class utilities |

No app-to-app imports are used. Applications consume shared code through named npm workspace dependencies and explicit package exports.

## Tooling & Runtime Constraints

- **npm Workspaces:** Root `package.json` and one `package-lock.json`; supported Node range is `>=24.0.0` and npm is pinned through the package manager field. Each workspace declares its direct dependencies; workspace links use npm's `*` range.
- **Turborepo:** `build` depends on upstream workspace builds and caches `dist/**`; `dev` is persistent and uncached; lint/typecheck/test tasks declare no output files. No remote cache or secret environment forwarding is configured.
- **TypeScript:** Strict mode is required and shared through root `tsconfig.base.json`; no configuration package is needed.
- **ESLint/Prettier:** Root flat ESLint and Prettier configurations are reused by the active app and package scripts. Formatter checks cover maintained source/config files without rewriting historical governance documentation.
- **Runtime compatibility:** ViNext Web/Admin production builds and local SSR previews are verified. Cloudflare Worker deployment compatibility and future React Native compatibility remain outside this phase.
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

## Deferred Decisions

| Decision | Current status | Required resolution |
| --- | --- | --- |
| ViNext production Cloudflare deployment | Not tested in Phase 04B | Validate the deployment adapter and Worker runtime during the deployment phase; do not run a Next.js/OpenNext fallback PoC unless a concrete blocker requires it. |
| Backend/API and server-only database/auth boundaries | Deferred | Define in Phase 08–09 before creating `apps/api`, database schemas, or production authentication. |
| Remote Turbo cache | Not configured | Add only if required; define access and secret isolation before enabling it. |
| Workspace-specific instruction file support | Host-dependent | Confirm current Antigravity, Codex, and Claude Code versions/settings and verify loaded instructions in each workspace. |
| Mobile sharing boundary | Deferred | Revisit only when Phase 06 is resumed; native UI remains separate from `packages/ui`. |

See [ADR-0001](../adr/ADR-0001-vinext-web-admin-foundation.md) for the selected ViNext foundation and its validation scope.

## References

- [Phase 04 roadmap](../../PROJECT_ROADMAP.md)
- [Monorepo and folder rules](../../.agents/rules/01-folder-structure.md)
- [Monorepo boundary rules](../../.agents/rules/17-monorepo-boundaries.md)
- [Agent discovery compatibility](../../.agents/README.md)