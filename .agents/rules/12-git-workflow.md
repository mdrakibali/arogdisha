---
trigger: model_decision
description: Arogdisha task branch, Conventional Commit, pull request, and merge gate workflow.
---

# 12 — Git Workflow

## Purpose
Standardize branching, commits, pull requests, and merge safety across all Arogdisha tasks (aligned with root `AGENTS.md` Section 8).

## Mandatory Requirements
- **Branches:** `main` is production; `develop` is integration. Branch from synced `origin/develop` (`git fetch origin && git merge --ff-only origin/develop`) using `feature/*`, `fix/*`, `docs/*`, `chore/*`, `refactor/*`, or `test/*` (or the exact requested branch).
- **Preserve Work:** Inspect `git status` and `git diff` first; preserve all existing unrelated user changes.
- **Commits & PRs:** Stage only task-related files, use Conventional Commits (`.agents/skills/git-commit/SKILL.md`), push with `-u origin <branch>`, and open/update a PR targeting `develop`.
- **Task Instructions Win:** An explicit owner instruction for a task (e.g., "do not commit/push/merge without permission") overrides the autonomous branch/commit/push/PR defaults in `AGENTS.md` Section 8.
- **Merge Gate:** No CI workflow is currently configured (`.github/` was removed in commit `4e703dd`); local `format:check`/`lint`/`typecheck`/`test`/`build` results are the gate. If CI is re-added, verify checks and approvals via `gh pr view`; merge with `gh pr merge --merge --delete-branch` only when authorized and checks pass; then switch to `develop` and `git pull --ff-only origin develop`.

## Prohibited Practices
- Working directly on `main` or `develop`.
- Using `git reset --hard`, `git clean -fd`, `git push --force`, rewriting history, deleting unmerged branches, or bypassing branch protection without explicit authorization.

## Verification & Related Docs
- **Check:** `git status`, `git branch`, and `gh pr view` after PR creation/merge.
- **Related:** `AGENTS.md` Section 8, `.agents/skills/git-commit/SKILL.md`.
