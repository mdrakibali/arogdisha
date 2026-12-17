---
name: git-commit
description: Draft an Arogdisha Conventional Commit message or create a local Git commit for the scope the user authorizes. Use for explicit Git commit or commit-message requests.
---

# Git Commit — Arogdisha

Read [AGENTS.md](../../../AGENTS.md) Section 8 and [.agents/rules/12-git-workflow.md](../../rules/12-git-workflow.md). Inspect the working tree and index from the repository root. For a message-only request, inspect the relevant diff and return the draft without staging files.

When creating a commit, stage only task-related files, preserve unrelated changes in the index and working tree, check the patch for unintended files, secrets, or sensitive healthcare data, and keep Git hooks enabled. If the scope is ambiguous because the tree contains unrelated work, ask which changes belong in the commit.

Use **Conventional Commits** (`type(scope): imperative subject` or `type: imperative subject`) and add a concise body when motivation, compatibility implications, or verification steps matter. Consult [examples](references/examples.md) for Arogdisha-aligned wording.

Verify the resulting commit and report its short hash and any remaining changes.
