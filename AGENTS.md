# AI Agent Governance — Arogdisha (আরোগদিশা)

This file is the central instruction entry point for all AI coding agents operating in the **Arogdisha** repository.

> **Phase 00 Scope Note:** Comprehensive multi-agent orchestration, custom skills, hooks, and tool-specific configurations belong to **Phase 04**. This document establishes the foundational governance rules effective immediately.

---

## 1. Context Awareness

Before starting any task, agents **must** read the relevant sections of:

1. [README.md](./README.md)
2. [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md)
3. [PROJECT_ROADMAP.md](./PROJECT_ROADMAP.md)
4. [DEVELOPMENT_PROGRESS.md](./DEVELOPMENT_PROGRESS.md)
5. [CONTRIBUTING.md](./CONTRIBUTING.md)
6. [SECURITY.md](./SECURITY.md)
7. Relevant phase-specific documentation under [docs/](./docs/README.md)

---

## 2. Development Discipline

- **Follow the approved phase:** Work strictly within the active approved phase in `DEVELOPMENT_PROGRESS.md` and `PROJECT_ROADMAP.md`.
- **No premature implementation:** Do not implement future phases (e.g., do not scaffold apps, install dependencies, or build backend schemas before their designated phase).
- **No unapproved dependencies:** Do not add packages, frameworks, or external services without explicit approval and compatibility validation.
- **No unnecessary abstractions:** Keep solutions simple, clear, and proportional to validated requirements.
- **No duplication:** Do not create duplicate modules, types, or duplicate documentation.
- **Follow repository conventions:** Respect established folder structures, naming, and git workflows.
- **Keep documentation current:** Update relevant documentation and `DEVELOPMENT_PROGRESS.md` whenever scope or implementation decisions change.
- **Record architectural decisions:** Document significant technical and architectural choices as ADRs under `docs/adr/`.

---

## 3. Engineering Standards

*(Applies when application engineering begins in Phase 04+)*

- Write clean, maintainable, modular code.
- Target a maximum of approximately **250 lines per authored source file** when practical; document justified exceptions.
- Separate UI components, domain types, constants, validation schemas, and business logic cleanly.
- Centralize design tokens; avoid hard-coded styles and embedded business/healthcare data inside UI components.
- Optimize rendering and avoid unnecessary re-renders on both Web and Android.
- Maintain strict boundaries between frontend and backend; keep frontend apps decoupled from database implementation details.
- Never expose server-only code, internal admin logic, or database/API credentials to client applications.

---

## 4. Agent Safety & Integrity

- **Secrets & credentials:** Never expose, log, or commit API keys, tokens, signing keys, or database credentials.
- **Healthcare & personal data:** Never commit sensitive healthcare information, patient medical records, NID numbers, or identifiable interview/research data.
- **No fabrication:** Never fabricate research findings, hospital statistics, user interviews, pricing data, or verified facility records.
- **Authorization & verification:** Never bypass authorization checks or publish unverified healthcare information or unverified allegations against identifiable individuals.
- **Git safety:** Never perform destructive Git operations (`git reset --hard`, `git clean -fd`, `git push --force`, unauthorized history rewriting, deleting unmerged branches, or discarding existing user changes) without explicit authorization.
- **Release & VCS gate:** For each explicitly assigned task, the project owner authorizes branch creation, task-related commits, branch pushes, and pull request creation targeting `develop`. Merging into `develop` requires passing checks/approvals and task permission; never merge directly into `main` or deploy without explicit authorization.
- **Truthful reporting:** Never claim that tests, linters, builds, or validations passed unless they were actually executed after the final edit and observed passing.

---

## 5. Mandatory Git & Task Execution Workflow

All AI coding agents must follow this workflow for every task (and keep `.agents/rules/12-git-workflow.md` aligned once Phase 04 agentic configurations are introduced):

- **Repository:** `https://github.com/mdrakibali/arogdisha`
- **Integration branch:** `develop`
- **Production branch:** `main`

### 5.1 Before Starting Every Task

1. Read `AGENTS.md`, `PROJECT_CONTEXT.md`, `PROJECT_ROADMAP.md`, and `DEVELOPMENT_PROGRESS.md`.
2. Inspect the current Git branch, working tree, and remote configuration.
3. Preserve all existing user changes.
4. Fetch the latest remote changes (`git fetch origin`).
5. Switch to `develop` and synchronize with `origin/develop` using fast-forward-only updates (`git merge --ff-only origin/develop`) when the working tree allows it.
6. Create a dedicated branch for the requested task using a meaningful name (or the exact branch name if specified in the task prompt):
   - `feature/<feature-name>`
   - `fix/<issue-name>`
   - `docs/<documentation-name>`
   - `chore/<task-name>`
   - `refactor/<module-name>`
   - `test/<test-name>`
7. Never implement tasks directly on `main` or `develop`.

### 5.2 Task Execution

- Analyze the requirements and inspect the existing implementation and relevant documentation.
- Prepare an implementation plan and load applicable rules, skills, and agent configurations.
- Delegate independent tasks to subagents when supported and appropriate.
- Implement only the authorized task; avoid unrelated changes and unnecessary dependencies.
- Update relevant documentation and `DEVELOPMENT_PROGRESS.md`.

### 5.3 Review and Verification

Before committing:

- Review all changed files for bugs, duplicated code, and unnecessary changes.
- Check security, privacy, and accessibility requirements (including exposed credentials, secrets, and sensitive healthcare information).
- Verify applicable formatting, linting, type checking, testing, and build scripts.
- Perform visual verification for UI changes.
- Validate Markdown links and references for documentation-only tasks.
- Fix issues introduced by the task before proceeding.

### 5.4 Commit

After successful verification:

- Inspect `git status` and `git diff`.
- Stage only files related to the current task; never include unrelated user changes.
- Create a meaningful [Conventional Commit](https://www.conventionalcommits.org/) (e.g., `docs: complete phase 03 design handoff`, `chore: configure agentic engineering foundation`, `feat: implement doctor directory`, `fix: resolve responsive navigation overflow`).

### 5.5 Push and Pull Request

- Push the task branch to GitHub with upstream tracking (`git push -u origin <branch>`).
- Automatically create a pull request targeting `develop` with a clear summary, changes, verification results, known limitations, and relevant screenshots when available.

### 5.6 Merge Policy

- Check pull request status and required CI checks.
- Merge into `develop` only when all required checks and approvals have passed and the task permits merging; if the task contains an explicit owner review gate, stop after creating the pull request.
- Never bypass branch protection or required approvals, never merge directly into `main`, and never deploy without explicit authorization.
- After an authorized successful merge: delete the merged task branch when safe, switch back to `develop`, pull the latest merged changes, and confirm that the working tree is clean or report preserved user changes.
- If authentication, merge conflicts, permissions, or failed checks prevent progress, report the blocker honestly.

---

## 6. Task Completion & Final Report Requirements

Every completed agent task must report:

1. **Task summary**
2. **Branch name**
3. **Files created, updated, and removed**
4. **Decisions made** (separating confirmed vs. proposed)
5. **Validation results** (exact checks run and their outcomes)
6. **Commit hash**
7. **Push status**
8. **Pull request URL**
9. **Merge status**
10. **Current repository branch**
11. **Remaining risks, issues, or blockers**
12. **Recommended next task**
