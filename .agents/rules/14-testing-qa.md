---
trigger: model_decision
description: Workspace-specific tests/builds, Turborepo tasks, backend/database test requirements, and repository-wide quality checks.
---

# 14 — Testing & Quality Assurance

*(Applies to documentation validation and all automated test suites.)*

## Purpose
Ensure every behavioral or documentation change is backed by reproducible, truthful verification.

## Mandatory Requirements
- Require unit/integration tests (Vitest) for Zod schemas, business rules (e.g., approved-only rating math, nullable prices, staged-revision isolation), and core UI interactions. Web and Admin currently have no automated tests and no `test` script; adding validator/action/mapper tests is required before their integration PRs are approved.
- E2E/accessibility checks (Playwright) for critical public, contribution, and admin workflows are **not yet adopted**: Playwright is not a dependency and needs owner approval first. Until then, record manual a11y/responsive checks explicitly.
- For documentation/config phases, validate Markdown links, YAML frontmatter, JSON syntax, path resolution, and zero-secret/PII hygiene.
- For monorepo code changes, map changed files to owning workspaces first; run the narrowest applicable workspace checks, then affected dependent-workspace checks. Use repository-level Turbo tasks for cross-workspace validation and avoid claiming unaffected workspaces were tested.
- Turbo tasks `build`, `lint`, `typecheck`, `test` are defined in `turbo.json`; root commands are `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, plus `npm run db:check -w @arogdisha/api` for schema/migration changes. **No CI workflow is currently configured** (the `.github/` directory was removed in commit `4e703dd`), so these run locally and the reported results are the only gate. Cache only deterministic outputs and never cache or expose secrets.
- **Backend tests:** API tests use `app.request()` against the Hono app (`apps/api/tests/`) and must cover the authorization matrix (anonymous, user, suspended, role, ownership), validation failures, and envelope shape. Tests that mock `pg.Client`/Drizzle do **not** prove constraints, transactions, CHECKs, or migrations; before any production-readiness claim, run migrations and the DB-dependent tests against an isolated real PostgreSQL database (never a shared/production database).
- Each app owns its framework-specific tests and builds. Shared packages own their unit/contract checks; test tooling must not introduce app-to-app source imports.
- Classify every check truthfully as `PASS`, `FAIL`, `SKIPPED`, `NOT_APPLICABLE`, or `BLOCKED` with exact commands and observed output.

## Prohibited Practices
- Reporting unexecuted checks as `PASS`, deleting failing assertions, or skipping regression tests on bug fixes.

## Verification & Related Docs
- **Check:** Run `verifier` after final edits; report workspace scope, exact commands, and repository-wide checks separately.
- **Related:** `18-backend-architecture.md`, `19-database-migrations.md`, `verifier.md`, `debugger.md`, `docs/02-requirements/ACCEPTANCE_CRITERIA.md`.

