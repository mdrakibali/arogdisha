---
name: git-commit
description: Draft a ZentoNest commit message or create a local Git commit for the scope the user authorizes. Use for explicit Git commit or commit-message requests.
---

# Git commit

Read the [Git workflow](../../rules/12-git-workflow.md). Inspect the working tree and index from the repository root. For a message-only request, use the relevant diff and return the draft without staging files.

When the user asks for a commit, identify its intended scope. Preserve unrelated changes in the index and working tree. Check the included patch for unintended files and secrets before committing. Keep hooks enabled. If the scope remains ambiguous because the tree contains unrelated work, ask which changes belong in the commit.

Follow the repository's recent commit message style where available. Use an imperative subject and add a body when readers need the motivation, compatibility implications or operational steps. Consult [examples](references/examples.md) for behavior-focused wording.

Verify the resulting commit and report its short hash and any remaining changes.
