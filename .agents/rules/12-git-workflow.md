# Git Workflow

Aligned with root `AGENTS.md` Section 5 (authoritative):

- **Repository:** `https://github.com/mdrakibali/arogdisha` · **Integration branch:** `develop` · **Production branch:** `main`.
- Before every task: inspect branch/working tree, preserve existing user changes, `git fetch origin`, fast-forward `develop` (`git merge --ff-only origin/develop`), and create a dedicated branch (`feature/*`, `fix/*`, `docs/*`, `chore/*`, `refactor/*`, `test/*`, or the exact requested branch). Never work directly on `main` or `develop`.
- Stage only task-related files and use Conventional Commits. Push with `-u origin <branch>` and open a PR targeting `develop` with summary, changes, validation results, and known limitations.
- Respect branch protection and review gates; never merge directly into `main`, never deploy without explicit authorization, and never run destructive Git commands (`git reset --hard`, `git clean -fd`, `git push --force`, deleting unmerged branches, or discarding user changes) without explicit authorization.
