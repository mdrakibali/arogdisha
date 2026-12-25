---
trigger: model_decision
description: Arogdisha Git workflow — work directly on develop, Conventional Commits, and branch safety rules.
---

# 12 — Git Workflow

## Purpose
Standardize branching, commits, and merge safety across all Arogdisha tasks (aligned with root `AGENTS.md` Section 8).

## Mandatory Requirements
- **Branches:** `main` is production; `develop` is the default active working and integration branch. **Do not create a new branch before starting a task.** Work directly on synced `develop` (`git fetch origin && git merge --ff-only origin/develop`) unless the project owner explicitly requests a separate branch.
- **Preserve Work:** Inspect `git status` and `git diff` first; preserve all existing unrelated user changes.
- **Commits:** Stage only task-related files and use Conventional Commits (`.agents/skills/git-commit/SKILL.md`).
- **Task Instructions Win:** An explicit owner instruction for a task (e.g., "do not commit/push/merge without permission") overrides the defaults in `AGENTS.md` Section 8.
- **Push & Merge Gate:** Push `develop` (`git push origin develop`) when authorized. Never bypass branch protection or required approvals. If an explicit branch/PR was requested, merge into `develop` only when authorized and local checks pass, then delete the merged branch.

## Prohibited Practices
- Working directly on `main`, merging directly into `main`, or deploying without explicit authorization.
- Creating unrequested task branches before starting work.
- Using `git reset --hard`, `git clean -fd`, `git push --force`, rewriting history, or deleting unmerged branches without explicit authorization.

## Verification & Related Docs
- **Check:** `git status` and `git branch` after committing/merging.
- **Related:** `AGENTS.md` Section 8, `.agents/skills/git-commit/SKILL.md`.
