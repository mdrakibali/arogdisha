# Contributing to Arogdisha (আরোগদিশা)

Thank you for your interest in contributing to **Arogdisha**. Because this platform handles civic healthcare navigation and pricing transparency, contributions must follow a disciplined, documentation-first, and privacy-conscious workflow.

> **Current Repository Note:** The conventions below define the **proposed workflow** for Arogdisha. Branch protection rules, GitHub Projects boards, and CI/CD checks are **not configured**. No CI workflow exists (the GitHub Actions workflow and issue/PR templates were removed in commit `4e703dd`), so contributors must run the verification commands locally (Section 4).

---

## 1. Branching Strategy

| Branch Pattern | Purpose |
| --- | --- |
| `main` | Production-ready, release-verified state only. |
| `develop` | Integration branch for validated work across phases (to be created when approved). |
| `feature/*` | New capabilities or phase deliverables (e.g., `feature/web-directory`). |
| `fix/*` | Bug fixes (e.g., `fix/apk-checksum-link`). |
| `docs/*` | Documentation, ADRs, and planning updates (e.g., `docs/phase-00-initialization`). |
| `refactor/*` | Internal code or structure improvements without behavior change. |
| `test/*` | Test suites, fixtures, and QA automation. |
| `chore/*` | Tooling, dependency maintenance, and repository hygiene. |

---

## 2. Commit Conventions

Use [Conventional Commits](https://www.conventionalcommits.org/) to keep history readable and traceable:

- `feat(scope): add hospital department filter`
- `fix(scope): correct diagnostic price formatting`
- `docs(phase-00): initialize project governance and roadmap`
- `refactor(contracts): simplify shared Zod schema`
- `test(web): add directory search unit tests`
- `chore(repo): update gitignore patterns`

---

## 3. Issue Tracking & Project Management

- Track tasks, bugs, documentation updates, and feature proposals using **GitHub Issues** and **GitHub Projects** (once configured).
- No issue templates are configured; describe the problem, target user, acceptance criteria, and privacy impact in the issue body.
- **Strict Privacy Rule:** Never include patient medical records, NID numbers, personal phone numbers, or unverified allegations against identifiable individuals in issues or comments.

---

## 4. Pull Request & Code Review Workflow

1. Branch from `develop` (or `main` when `develop` is not yet established).
2. Keep pull requests focused on a single issue or phase deliverable.
3. Describe the change in the PR body: summary, verification results (exact commands), security/privacy impact, documentation updates, and known limitations. Run locally and report: `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` (plus `npm run db:check -w @arogdisha/api` for schema changes). Do not claim a check passed unless it was run.
4. Obtain peer/maintainer review before merging.
5. Do not merge or push directly to `main` without explicit maintainer approval.

---

## 5. Documentation Update Requirements

- Any change to product scope, API contracts, architecture, or workflows **must** update the corresponding documentation (`PROJECT_CONTEXT.md`, `PROJECT_ROADMAP.md`, `DEVELOPMENT_PROGRESS.md`, or `docs/`).
- Significant architectural or technology changes require an ADR in `docs/adr/`.

---

## 6. Definition of Ready (DoR)

A task or issue is ready to be worked on when:

- It aligns with the currently active development phase in `PROJECT_ROADMAP.md`.
- Its problem statement, target user, and acceptance criteria are clearly defined.
- Dependencies on prior phases or contracts are identified.
- Privacy and healthcare-safety constraints have been considered.

---

## 7. Definition of Done (DoD)

A task or pull request is done when:

- Acceptance criteria are met and verified.
- Relevant tests, linters, and validation checks pass (when applicable to the phase).
- No secrets, credentials, PII, or unverified healthcare claims are introduced.
- Affected documentation and `DEVELOPMENT_PROGRESS.md` are updated.
- Code/documentation review is completed and approved.
