# 14 — Testing & Quality Assurance

*(Applies to docs validation now and automated test suites in Phase 04B+)*

## Purpose
Ensure every behavioral or documentation change is backed by reproducible, truthful verification.

## Mandatory Requirements
- Require unit/integration tests (Vitest) for Zod schemas, business rules (e.g., approved-only rating math, nullable prices, staged-revision isolation), and core UI interactions.
- Require E2E/accessibility checks (Playwright) for critical public, contribution, and admin workflows in Phase 05–10.
- For documentation/config phases, validate Markdown links, YAML frontmatter, JSON syntax, path resolution, and zero-secret/PII hygiene.
- Classify every check truthfully as `PASS`, `FAIL`, `SKIPPED`, `NOT_APPLICABLE`, or `BLOCKED` with exact commands and observed output.

## Prohibited Practices
- Reporting unexecuted checks as `PASS`, deleting failing assertions, or skipping regression tests on bug fixes.

## Verification & Related Docs
- **Check:** Run `verifier` agent after final edits and before commit/PR.
- **Related:** `verifier.md`, `debugger.md`, `docs/02-requirements/ACCEPTANCE_CRITERIA.md`.

