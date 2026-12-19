---
trigger: always_on
description: Arogdisha project scope, owner-approved phase gates, privacy guardrails, and contract-first baseline (API exists; Web/Admin are mock-data until the approved integration phase).
---

# 00 — Project Overview & Phase Boundaries

## Purpose
Establish Arogdisha's product scope, active-phase discipline, and frontend-first / API-contract-first architecture so agents never implement premature or out-of-scope features.

## Mandatory Requirements
- Operate strictly within **Thakurgaon district** initial scope across the **Public Website** and **Administration & Moderation Portal** (`Android` native app and APK distribution are deferred per `PROJECT_ROADMAP.md`).
- Follow the active approved phase in `DEVELOPMENT_PROGRESS.md` and `PROJECT_ROADMAP.md`.
- Maintain the **contract-first** boundary: `@arogdisha/contracts` is the single source of truth. The Hono API (`apps/api`), Drizzle schema, and Better Auth exist locally; Web/Admin still render local mock data and are **not yet integrated** with the API. Actual API integration is a separate, owner-approved phase.
- Keep mock/illustrative data clearly separated from verified production data.

## Prohibited Practices
- Scaffolding new applications, installing unapproved npm packages, or deploying/publishing before the owner authorizes it.
- Starting frontend-to-API integration, removing the Web/Admin mock layer, or introducing roadmap features (e.g., Android, medicines catalog, review reporting) without an owner-approved phase.
- Backend, schema, migration, or auth changes are allowed only inside an owner-approved task and must follow [rule 18](./18-backend-architecture.md) and [rule 19](./19-database-migrations.md).
- Re-introducing the removed **Complaints** module (no route, table, or contract exists) without an explicit owner decision.

## Exceptions & Approval
- Any phase-gate exception or new dependency requires explicit project owner approval and an ADR under `docs/adr/` for architectural choices.

## Verification & Related Docs
- **Check:** Confirm `git diff` touches only the authorized task scope and run the affected workspace checks (see [rule 14](./14-testing-qa.md)).
- **Related:** `PROJECT_CONTEXT.md`, `PROJECT_ROADMAP.md`, `DEVELOPMENT_PROGRESS.md`, `docs/backend/DEVELOPMENT_PROGRESS.md`.
