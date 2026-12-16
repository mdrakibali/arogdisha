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
- **Git safety:** Never perform destructive Git operations (`reset --hard`, `push --force`, `branch -D`, etc.) without explicit approval.
- **Release & VCS gate:** Never commit, push, merge, or deploy without explicit authorization from the project owner.
- **Truthful reporting:** Never claim that tests, linters, builds, or validations passed unless they were actually executed after the final edit and observed passing.

---

## 5. Task Completion Requirements

Every completed agent task must report:

1. **Summary of changes**
2. **Created and modified files**
3. **Decisions made** (separating confirmed vs. proposed)
4. **Validation performed** (exact checks run and their outcomes)
5. **Remaining risks**
6. **Known blockers**
7. **Recommended next task**
