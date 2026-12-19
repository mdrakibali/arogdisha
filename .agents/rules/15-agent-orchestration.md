---
trigger: model_decision
description: Task routing, role ownership, independent review, delegation, and sequential fallbacks.
---

# 15 — Agent Orchestration & Collaboration

## Purpose
Define deterministic task routing, parallel execution safety, read/write ownership, and sequential fallbacks across Arogdisha agents.

## Mandatory Requirements
- **Default Execution Sequence:** `Context loading` → `Architecture assessment` → `Implementation planning` → `Scoped implementation` → `Independent review` → `Security / Healthcare data review (when applicable)` → `Verification` → `Documentation update` → `Git workflow`.
- **Parallel Execution:** Invoke parallel subagents **only** when responsibilities and file-write scopes do not conflict (e.g., parallel read-only `reviewer`, `security-reviewer`, and `healthcare-data-verifier`). Never run two writers on the same files concurrently.
- **Host Invocation Reality:** Markdown files in `.agents/agents/` are role specifications, **not** automatic runtime subagents across all hosts. In Antigravity, invoke via `invoke_subagent` with `Model: "flash_lite"` (an Antigravity-specific value in `.agents/agents/*.md` frontmatter) unless the user explicitly requests another model. In Claude Code these files are **not** native subagents (they have no `tools:` restriction, so "read-only" is advisory prose only): either use the host's generic agent tool with the role file as the brief, or execute each role's checklist sequentially in the main session. Label each phase explicitly.
- **Routing:** Backend API changes use `backend-engineer` (scoped to `apps/api`, `packages/contracts`, `packages/api-client`) followed by `reviewer` ∥ `security-reviewer`, then `verifier`; see the routing matrix in `.agents/ORCHESTRATION.md`.
- **Evidence Gate:** `reviewer`, `security-reviewer`, `healthcare-data-verifier`, and `verifier` must provide concrete file/command evidence and never approve untested work.

## Prohibited Practices
- Skipping independent review/verification before commits, or assuming `.agents/agents/` auto-spawns workers in unsupported clients.

## Verification & Related Docs
- **Check:** Confirm task report includes which roles/fallbacks executed and their exact findings.
- **Related:** `AGENTS.md` Sections 2–4, `.agents/README.md`.

