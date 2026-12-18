# 04 — Frontend & Monorepo Engineering

## Purpose

Documents the monorepo (Web, Admin, and the Hono API), selected ViNext runtime, shared API contracts and api-client, design tokens, mock API infrastructure, and engineering standards. Android-specific setup remains deferred. Backend design docs live in [docs/backend/](../backend/ARCHITECTURE.md).

## Expected Documents

- [ViNext architecture decision](../adr/ADR-0001-vinext-web-admin-foundation.md) and local build/runtime verification
- [Backend stack decision](../adr/ADR-0002-backend-stack.md) (Hono, Drizzle/Neon/Hyperdrive, Better Auth, R2, Workers)
- Monorepo structure and workspace conventions
- [Monorepo architecture baseline](./MONOREPO_ARCHITECTURE.md) (updated for the implemented `apps/api` and shared packages)
- Shared API contract and Zod schema guidelines
- Mock API infrastructure and mock dataset rules
- Frontend testing and linting standards
- Agent engineering rules and skill configurations (historical records) — see [AGENT_MIGRATION_INVENTORY.md](./AGENT_MIGRATION_INVENTORY.md) and [AGENTIC_FOUNDATION_QUALITY_REPORT.md](./AGENTIC_FOUNDATION_QUALITY_REPORT.md) (`IN_REVIEW`; both are Phase 04A/04B snapshots, superseded in part by rules 18–19 and `.agents/README.md`)

## Responsible Development Phase

- **Phase 04 — Frontend Engineering Foundation** (with updates during Phases 05–07)

- **Current Completion Status:** `IN_PROGRESS` *(foundation and backend implemented locally; frontend-to-API integration not started and not yet approved; no CI workflow is configured, verification runs locally)*

## Dependencies

- Phase 03 — Product Design and UI/UX
