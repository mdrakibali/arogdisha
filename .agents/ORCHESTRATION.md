# Agent Orchestration & Task Routing Matrix — Arogdisha

This document defines deterministic agent routing, read/write ownership, parallelization rules, and sequential fallbacks for common Arogdisha tasks (governed by `.agents/rules/15-agent-orchestration.md`).

---

## 1. Default Execution Sequence

`Context loading` → `Architecture assessment` → `Implementation planning` → `Scoped implementation` → `Independent review` → `Security / Healthcare data review (when applicable)` → `Verification` → `Documentation update` → `Git workflow`

- **Parallel Rule:** Run multiple read-only subagents (`reviewer`, `security-reviewer`, `healthcare-data-verifier`) in parallel after implementation. Never run two write-capable agents on overlapping files concurrently.
- **Model Selection:** Pass `Model: "flash_lite"` when invoking subagents via `invoke_subagent` (matching `model: flash_lite` in `.agents/agents/*.md`) to minimize token usage and latency unless the user explicitly requests a larger model.
- **Sequential Fallback:** When a host (e.g., Codex CLI or single-agent mode) does not support native subagent spawning, execute each assigned role's checklist sequentially in the main session and label each gate explicitly in the final report.

---

## 2. Task Category Routing Matrix

| Task Category | Primary Agent (Write Scope) | Supporting Agents (Read-Only) | Required Skills | Execution Order & Parallelism | Verification Gates & Handoff Artifacts |
| --- | --- | --- | --- | --- | --- |
| **New Frontend Page** | `ui-ux` (scoped route + components) | `architect` (pre), `healthcare-data-verifier`, `reviewer`, `verifier` | `shadcn`, `frontend-design`, `vercel-react-best-practices`, `accessibility-audit` | `architect` → `ui-ux` → (`reviewer` ∥ `healthcare-data-verifier`) → `verifier` | Lint, typecheck, build, responsive (`1440`/`768`/`390`), WCAG 2.2 AA; `ROUTE_MAP` & `DEVELOPMENT_PROGRESS` update |
| **Figma-to-Code Implementation** | `ui-ux` (scoped route + tokens/primitives) | `architect`, `reviewer`, `healthcare-data-verifier`, `verifier` | `figma-to-arogdisha`, `shadcn`, `accessibility-audit`, `web-perf` | `architect` → `ui-ux` → (`reviewer` ∥ `healthcare-data-verifier`) → `verifier` | Figma node fidelity, semantic tokens, no AI placeholder claims (`18:138`), a11y + state checks |
| **Component Refactoring** | `ui-ux` (target component + tests) | `reviewer`, `verifier` | `codebase-design`, `vercel-react-best-practices`, `accessibility-audit` | `ui-ux` → `reviewer` → `verifier` | ≤250-line check, zero behavior regressions, passing unit/component tests |
| **Architecture Change** | Main agent (docs/ADR) or authorized engineer | `architect`, `reviewer`, `security-reviewer`, `verifier` | `codebase-design`, `api-contracts` | `architect` → Plan/ADR → Scoped edit → (`reviewer` ∥ `security-reviewer`) → `verifier` | Workspace ownership, dependency direction, runtime compatibility, and boundary sign-off; ADR when a decision is finalized |
| **Bug Investigation** | `debugger` (minimal root-cause fix + regression test) | `reviewer`, `verifier` | Domain-relevant skill | `debugger` → `reviewer` → `verifier` | Exact failing command reproduced, root cause isolated, regression test passing |
| **Security-Sensitive Feature** | Scoped engineer / `ui-ux` | `architect`, `security-reviewer`, `reviewer`, `verifier` | `security-audit`, `api-contracts` | `architect` → Scoped edit → (`reviewer` ∥ `security-reviewer`) → `verifier` | Google OAuth, server-side RBAC/ownership, Zod validation, zero PII/secrets |
| **Healthcare Data Submission** | Scoped engineer / `ui-ux` | `architect`, `healthcare-data-verifier`, `security-reviewer`, `reviewer`, `verifier` | `healthcare-data-verification`, `api-contracts`, `content-moderation` | `architect` → Scoped edit → (`reviewer` ∥ `healthcare-data-verifier` ∥ `security-reviewer`) → `verifier` | `BR-030`–`BR-037` compliance, `Unavailable` (`null`) prices, staged revision isolation |
| **Moderation Workflow** | Scoped engineer / `ui-ux` | `architect`, `healthcare-data-verifier`, `security-reviewer`, `reviewer`, `verifier` | `content-moderation`, `security-audit` | `architect` → Scoped edit → (`reviewer` ∥ `security-reviewer` ∥ `healthcare-data-verifier`) → `verifier` | Approved-only ratings, separate complaint queue, `AuditEvent` logging, RBAC `D19` |
| **Documentation Update** | Main agent (docs only) | `reviewer`, `verifier` | `healthcare-data-verification` (if domain docs) | Scoped doc edit → `reviewer` → `verifier` | Markdown links, path checks, `DEVELOPMENT_PROGRESS.md` sync, zero fabricated data |
| **Monorepo Setup / Workspace Change** | Authorized engineer after Phase 04B gate | `architect`, `reviewer`, `security-reviewer`, `verifier` | `codebase-design`, `api-contracts` | `architect` → scoped workspace change → reviewer/security review → verifier | Affected workspace graph, no app-to-app imports/cycles, public exports, runtime isolation, per-workspace checks and relevant Turbo graph |
| **Production-Readiness Review** | Read-only audit team | `architect`, `reviewer`, `security-reviewer`, `healthcare-data-verifier`, `verifier` | `security-audit`, `accessibility-audit`, `web-perf`, `healthcare-data-verification` | Run all 5 read-only agents in parallel → consolidate blockers | Full `PASS/FAIL/BLOCKED` matrix across all gates; zero unexecuted claims |

