---
trigger: always_on
description: Arogdisha project scope, active phase gates, privacy guardrails, and frontend-first/API-contract-first baseline.
---

# 00 — Project Overview & Phase Boundaries

## Purpose
Establish Arogdisha's product scope, active-phase discipline, and frontend-first / API-contract-first architecture so agents never implement premature or out-of-scope features.

## Mandatory Requirements
- Operate strictly within **Thakurgaon district** initial scope across the **Public Website** and **Administration & Moderation Portal** (`Android` native app and APK distribution are deferred per `PROJECT_ROADMAP.md`).
- Follow the active approved phase in `DEVELOPMENT_PROGRESS.md` and `PROJECT_ROADMAP.md`.
- Maintain the **frontend-first, API-contract-first** boundary: shared TypeScript/Zod contracts and mock APIs precede backend implementation (Phase 08–09).
- Keep mock/illustrative data clearly separated from verified production data.

## Prohibited Practices
- Scaffolding applications, installing unapproved npm packages, creating database schemas, or deploying before their designated phase is authorized.
- Introducing backend services, Drizzle/SQL migrations, or auth providers during documentation or frontend-only phases unless explicitly authorized.

## Exceptions & Approval
- Any phase-gate exception or new dependency requires explicit project owner approval and an ADR under `docs/adr/` for architectural choices.

## Verification & Related Docs
- **Check:** Confirm `git diff` touches only artifacts permitted in the active phase; verify `package.json` / DB schemas are absent before Phase 04B/08.
- **Related:** `PROJECT_CONTEXT.md`, `PROJECT_ROADMAP.md`, `DEVELOPMENT_PROGRESS.md`.
