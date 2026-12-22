# AI Agent Governance — Arogdisha (আরোগদিশা)

This file is the authoritative central instruction entry point for all AI coding agents operating in the **Arogdisha** repository.

> **Host note:** Claude Code auto-loads only this file (via `CLAUDE.md`). `.agents/rules/`, `.agents/skills/`, and `.agents/agents/` are **not** auto-discovered there; read the relevant rule files explicitly before acting (see [.agents/README.md](./.agents/README.md)).
>
> **Authority & Precedence:** `.agents/rules/` (`00` through `19`) are the single source of truth for engineering, monorepo boundaries, TypeScript, component, security, testing, accessibility, and healthcare data rules. If a skill conflicts with `.agents/rules/`, **`.agents/rules/` win**. See [.agents/README.md](./.agents/README.md) for Antigravity, Codex, and Claude Code discovery compatibility (root [CLAUDE.md](./CLAUDE.md) points here without duplicating rules).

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
8. Backend architecture & audit documentation under [docs/backend/](./docs/backend/ARCHITECTURE.md) (`ARCHITECTURE.md`, `REFERENCE_REPOSITORY_AUDIT.md`, `DEVELOPMENT_PLAN.md`, `DEVELOPMENT_PROGRESS.md`)
9. Applicable rules under `.agents/rules/` (`00-overview.md` through `19-database-migrations.md`)

---

## 2. Mandatory Execution Sequence

Execute every engineering and documentation task in this order (see [.agents/ORCHESTRATION.md](./.agents/ORCHESTRATION.md) for per-task-category routing and sequential fallbacks):

1. **Context loading:** Read root docs, active phase status, and `.agents/rules/`.
2. **Architecture review:** Confirm module boundaries, shared contracts, and phase scope (invoke `architect` for structural changes).
3. **Implementation plan:** Define scoped files, validation checks, and rollback/safety boundaries before editing.
4. **Scoped implementation:** Implement only the authorized task; use parallel subagents **only** where responsibilities and write scopes do not conflict.
5. **Code review:** Run `reviewer` (read-only) to verify correctness, strict TypeScript, ≤250-line guideline, and accessibility.
6. **Security & healthcare data review:** Run `security-reviewer` and `healthcare-data-verifier` (read-only) for auth, RBAC, PII, or healthcare-domain changes.
7. **Verification:** Run `verifier` (or exact checks) after final edits; **never approve untested work** or claim unexecuted checks passed.
8. **Documentation update:** Update affected `docs/` and `DEVELOPMENT_PROGRESS.md`.
9. **Git workflow:** Follow Section 8 (`chore/`, `feature/`, `fix/`, `docs/` branch from `develop`, Conventional Commit, push, PR to `develop`).

### Fast Implementation Mode Override

When the user **explicitly requests `Fast Implementation Mode`** for a task, the execution restrictions defined in [figma-to-arogdisha](./.agents/skills/figma-to-arogdisha/SKILL.md#fast-implementation-mode) apply **only to that task** (direct implementation on `develop` when authorized, no subagents, no extensive audit/full review/full test suite, essential implementation checks only, and no branch/commit/push/PR/merge). At all other times, the standard workflow above remains unchanged.

---

## 3. Rules, Agents & Skill Routing

### Rules Index (`.agents/rules/` — Single Source of Truth)

- **Foundation & Structure:** [00-overview.md](./.agents/rules/00-overview.md), [01-folder-structure.md](./.agents/rules/01-folder-structure.md), [02-naming-conventions.md](./.agents/rules/02-naming-conventions.md), [17-monorepo-boundaries.md](./.agents/rules/17-monorepo-boundaries.md)
- **Types, Validation & Design:** [03-typescript-types.md](./.agents/rules/03-typescript-types.md), [04-validation-zod.md](./.agents/rules/04-validation-zod.md), [05-design-system-tokens.md](./.agents/rules/05-design-system-tokens.md)
- **Contracts, Security & State:** [06-api-contracts.md](./.agents/rules/06-api-contracts.md), [07-security-privacy.md](./.agents/rules/07-security-privacy.md), [08-state-management.md](./.agents/rules/08-state-management.md)
- **Components, Imports & Quality:** [09-components.md](./.agents/rules/09-components.md), [10-imports-exports.md](./.agents/rules/10-imports-exports.md), [11-error-formatting-env.md](./.agents/rules/11-error-formatting-env.md)
- **Git, Domain & Assurance:** [12-git-workflow.md](./.agents/rules/12-git-workflow.md), [13-healthcare-data-moderation.md](./.agents/rules/13-healthcare-data-moderation.md), [14-testing-qa.md](./.agents/rules/14-testing-qa.md)
- **Orchestration & Accessibility:** [15-agent-orchestration.md](./.agents/rules/15-agent-orchestration.md), [16-accessibility-responsive.md](./.agents/rules/16-accessibility-responsive.md)
- **Backend & Data:** [18-backend-architecture.md](./.agents/rules/18-backend-architecture.md), [19-database-migrations.md](./.agents/rules/19-database-migrations.md)

### Agent Selection (`.agents/agents/`)

| Agent | Role & Write Scope | When to Invoke |
| --- | --- | --- |
| `architect` | Read-only | Workspace ownership, dependency direction, contracts, runtime compatibility, route ownership, ADRs |
| `backend-engineer` | Scoped writes: `apps/api`, `packages/contracts`, `packages/api-client` (never frontends) | Hono routes/services, Drizzle schema & migrations, auth/RBAC rules, contracts, backend tests |
| `ui-ux` | Scoped UI writes | App-owned UI vs. shared web primitives, Figma, tokens, Bengali `Baloo Da 2`, WCAG 2.2 AA |
| `debugger` | Diagnostic / minimal fix | Workspace-scoped build, runtime, TypeScript, lint, or test failures + regression tests |
| `reviewer` | Read-only (evidence-based) | Cross-workspace imports, server-only leakage, duplicate contracts, API-contract drift, strict types, duplication, and tests |
| `verifier` | Read-only (command checks) | Affected-workspace and repository-wide format, lint, typecheck, tests, builds, a11y, links, and doc-sync |
| `security-reviewer` | Read-only (evidence-based) | Google Auth, RBAC, IDOR, ownership, XSS/CSRF/injection, PII/NID/medical exclusion, secret isolation |
| `healthcare-data-verifier` | Read-only (evidence-based) | `BR-030`–`BR-037` (no blood sales, multi-chamber independence, approved-only ratings, no maps/ETA, no fabrication) |

### Skill Routing (`.agents/skills/`)

| Task | Skill |
| --- | --- |
| Translate Figma Page 1 frames to Arogdisha UI *(auto-activate whenever a Figma URL is shared)* | [figma-to-arogdisha](./.agents/skills/figma-to-arogdisha/SKILL.md) |
| Design or refine UI hierarchy and layout | [frontend-design](./.agents/skills/frontend-design/SKILL.md) |
| Add or customize `shadcn/ui` primitives | [shadcn](./.agents/skills/shadcn/SKILL.md) |
| Optimize React/Next/ViNext rendering & client boundaries | [vercel-react-best-practices](./.agents/skills/vercel-react-best-practices/SKILL.md) |
| Design or refactor module interfaces | [codebase-design](./.agents/skills/codebase-design/SKILL.md) |
| Audit Core Web Vitals & asset performance | [web-perf](./.agents/skills/web-perf/SKILL.md) |
| Define or validate shared TypeScript/Zod API contracts | [api-contracts](./.agents/skills/api-contracts/SKILL.md) |
| Verify healthcare data provenance & multi-chamber/blood-bank rules | [healthcare-data-verification](./.agents/skills/healthcare-data-verification/SKILL.md) |
| Implement/review contributions, staged edits & reviews (the Complaints module is removed from current scope: no route, table, or contract; do not re-introduce without an owner decision) | [content-moderation](./.agents/skills/content-moderation/SKILL.md) |
| Audit WCAG 2.2 AA & Bengali `Baloo Da 2` accessibility | [accessibility-audit](./.agents/skills/accessibility-audit/SKILL.md) |
| Audit Google Auth, RBAC, ownership & secret hygiene | [security-audit](./.agents/skills/security-audit/SKILL.md) |
| Add/change Hono API modules, routes, services, api-client methods | [backend-api-development](./.agents/skills/backend-api-development/SKILL.md) |
| Change Drizzle schema, generate/verify migrations, seeds | [database-migrations](./.agents/skills/database-migrations/SKILL.md) |
| Assess API-integration and Cloudflare deployment readiness | [release-readiness](./.agents/skills/release-readiness/SKILL.md) |
| Draft Conventional Commits (respecting Section 8) | [git-commit](./.agents/skills/git-commit/SKILL.md) |
| Terse prose or terse review comments on explicit request | [caveman](./.agents/skills/caveman/SKILL.md), [caveman-review](./.agents/skills/caveman-review/SKILL.md) |

---

## 4. Permission Boundaries & Escalation Criteria

- **Autonomous within task scope:** Reading files, creating/editing files within the authorized phase, running read-only subagents in parallel, running local checks, creating a task branch from `develop`, committing task files, pushing the branch, and opening a PR targeting `develop`.
- **Must escalate and stop:** Unmerged prerequisite gates, ambiguous product/legal requirements, requests touching `main` or production deployment, unapproved dependencies or unapproved scaffolding, destructive Git commands, missing credentials/authentication, or failing checks that cannot be resolved within task scope.

---

## 5. Development Discipline

- **Follow the approved phase:** Work strictly within the active approved phase in `DEVELOPMENT_PROGRESS.md` and `PROJECT_ROADMAP.md`.
- **No premature implementation:** Do not implement unapproved phases (e.g., do not start frontend-to-API integration, remove the Web/Admin mock layer, scaffold `apps/mobile`, or add dependencies/schemas/features outside the owner-approved task; see `DEVELOPMENT_PROGRESS.md` and `docs/backend/DEVELOPMENT_PROGRESS.md`).
- **No unapproved dependencies:** Do not add packages, frameworks, or external services without explicit approval and compatibility validation.
- **No unnecessary abstractions:** Keep solutions simple, clear, and proportional to validated requirements.
- **No duplication:** Do not create duplicate modules, types, or duplicate documentation.
- **Follow repository conventions:** Respect established folder structures, naming, and git workflows.
- **Keep documentation current:** Update relevant documentation and `DEVELOPMENT_PROGRESS.md` whenever scope or implementation decisions change.
- **Record architectural decisions:** Document significant technical and architectural choices as ADRs under `docs/adr/`.

---

## 6. Engineering Standards

*(Applies to all application code in `apps/web`, `apps/admin`, `apps/api`, and `packages/*`; detailed in `.agents/rules/`)*

- Write clean, maintainable, modular code.
- Target a maximum of approximately **250 lines per authored source file** when practical; document justified exceptions.
- Give each source file a meaningful responsibility. Keep related logic together and split large files by behavior or use case. Avoid forwarding modules and artificial splits made only to meet the line target.
- Define shared schemas and their derived types in the owning package. Import them directly from its canonical public exports and use the same names across workspaces. Use re-exports for intentional public entry points and compatibility where needed. Avoid pass-through files, redundant aliases, and duplicate type definitions. Check all consumers before removing an internal module.
- Separate UI components, domain types, constants, validation schemas, and business logic cleanly.
- Keep sample, test, demo, mock, and placeholder markers out of production tables, domain models, and API contracts. Keep fixtures and factories in development or test code and restrict fixture seeds to isolated local databases. Preserve real publication, verification, provenance, moderation, and audit fields.
- Centralize design tokens; avoid hard-coded styles and embedded business/healthcare data inside UI components.
- Optimize rendering and avoid unnecessary re-renders.
- Maintain strict boundaries between frontend and backend; keep frontend apps decoupled from database implementation details.
- Never expose server-only code, internal admin logic, or database/API credentials to client applications.

---

## 7. Agent Safety & Integrity

- **Secrets & credentials:** Never expose, log, or commit API keys, tokens, signing keys, or database credentials.
- **Healthcare & personal data:** Never commit sensitive healthcare information, patient medical records, NID numbers, or identifiable interview/research data.
- **No fabrication:** Never fabricate research findings, hospital statistics, user interviews, pricing data, or verified facility records.
- **Authorization & verification:** Never bypass authorization checks or publish unverified healthcare information or unverified allegations against identifiable individuals.
- **Git safety:** Never perform destructive Git operations (`git reset --hard`, `git clean -fd`, `git push --force`, unauthorized history rewriting, deleting unmerged branches, or discarding existing user changes) without explicit authorization.
- **Release & VCS gate:** For each explicitly assigned task, the project owner authorizes branch creation, task-related commits, branch pushes, and pull request creation targeting `develop`. Merging into `develop` requires passing checks/approvals and task permission; never merge directly into `main` or deploy without explicit authorization.
- **Truthful reporting:** Never claim that tests, linters, builds, or validations passed unless they were actually executed after the final edit and observed passing.

---

## 8. Mandatory Git & Task Execution Workflow

All AI coding agents must follow this workflow for every task (kept aligned with [.agents/rules/12-git-workflow.md](./.agents/rules/12-git-workflow.md)):

- **Repository:** `https://github.com/mdrakibali/arogdisha`
- **Integration branch:** `develop`
- **Production branch:** `main`

### 8.1 Before Starting Every Task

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

### 8.2 Task Execution

- Analyze the requirements and inspect the existing implementation and relevant documentation.
- Prepare an implementation plan and load applicable rules, skills, and agent configurations.
- Delegate independent tasks to subagents when supported and appropriate.
- Implement only the authorized task; avoid unrelated changes and unnecessary dependencies.
- Update relevant documentation and `DEVELOPMENT_PROGRESS.md`.

### 8.3 Review and Verification

Before committing:

- Review all changed files for bugs, duplicated code, and unnecessary changes.
- Check security, privacy, and accessibility requirements (including exposed credentials, secrets, and sensitive healthcare information).
- Verify applicable formatting, linting, type checking, testing, and build scripts.
- Perform visual verification for UI changes.
- Validate Markdown links and references for documentation-only tasks.
- Fix issues introduced by the task before proceeding.

### 8.4 Commit

After successful verification:

- Inspect `git status` and `git diff`.
- Stage only files related to the current task; never include unrelated user changes.
- Create a meaningful [Conventional Commit](https://www.conventionalcommits.org/) (e.g., `docs: complete phase 03 design handoff`, `chore: configure agentic engineering foundation`, `feat: implement doctor directory`, `fix: resolve responsive navigation overflow`).

### 8.5 Push and Pull Request

- Push the task branch to GitHub with upstream tracking (`git push -u origin <branch>`).
- Automatically create a pull request targeting `develop` with a clear summary, changes, verification results, known limitations, and relevant screenshots when available.

### 8.6 Merge Policy

- Check pull request status and required CI checks.
- Merge into `develop` only when all required checks and approvals have passed and the task permits merging; if the task contains an explicit owner review gate, stop after creating the pull request.
- Never bypass branch protection or required approvals, never merge directly into `main`, and never deploy without explicit authorization.
- After an authorized successful merge: delete the merged task branch when safe, switch back to `develop`, pull the latest merged changes, and confirm that the working tree is clean or report preserved user changes.
- If authentication, merge conflicts, permissions, or failed checks prevent progress, report the blocker honestly.

---

## 9. Task Completion & Final Report Requirements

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
