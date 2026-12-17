---
trigger: model_decision
description: Phase-aware validation, workspace-specific tests/builds, Turborepo tasks, and repository-wide quality checks.
---

# 14 — Testing & Quality Assurance

*(Applies to docs validation now and automated test suites in Phase 04B+)*

## Purpose
Ensure every behavioral or documentation change is backed by reproducible, truthful verification.

## Mandatory Requirements
- Require unit/integration tests (Vitest) for Zod schemas, business rules (e.g., approved-only rating math, nullable prices, staged-revision isolation), and core UI interactions.
- Require E2E/accessibility checks (Playwright) for critical public, contribution, and admin workflows in Phase 05–10.
- For documentation/config phases, validate Markdown links, YAML frontmatter, JSON syntax, path resolution, and zero-secret/PII hygiene.
- For monorepo code changes, map changed files to owning workspaces first; run the narrowest applicable workspace checks, then affected dependent-workspace checks. Use repository-level Turbo tasks for cross-workspace validation and avoid claiming unaffected workspaces were tested.
- Define Turbo tasks and dependency/output/cache behavior with the Phase 04B setup; cache only deterministic outputs and never cache or expose secrets. Confirm the affected-task graph and CI checks against the actual root scripts and pipeline before reporting results.
- Each app owns its framework-specific tests and builds. Shared packages own their unit/contract checks; test tooling must not introduce app-to-app source imports.
- Classify every check truthfully as `PASS`, `FAIL`, `SKIPPED`, `NOT_APPLICABLE`, or `BLOCKED` with exact commands and observed output.

## Prohibited Practices
- Reporting unexecuted checks as `PASS`, deleting failing assertions, or skipping regression tests on bug fixes.

## Verification & Related Docs
- **Check:** Run `verifier` after final edits; report workspace scope, exact commands, and repository-wide checks separately.
- **Related:** `verifier.md`, `debugger.md`, `docs/02-requirements/ACCEPTANCE_CRITERIA.md`.

