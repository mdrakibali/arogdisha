# Arogdisha Documentation Index

Welcome to the central documentation index for **Arogdisha (আরোগদিশা)** — an independent, citizen-centric healthcare navigation and transparency platform starting in Thakurgaon, Bangladesh.

> **Current Status:** Pre-integration audit. Web/Admin pages (mock data only) and the Hono API/database/auth/contracts are implemented locally; Web/Admin are **not yet integrated** with the API, and integration is not yet approved. Live Google OAuth, an external Neon database, and deployment are unverified. See [DEVELOPMENT_PROGRESS.md](../DEVELOPMENT_PROGRESS.md) and [backend/DEVELOPMENT_PROGRESS.md](./backend/DEVELOPMENT_PROGRESS.md).

## Root Project Documents

| Document | Purpose |
| --- | --- |
| [README.md](../README.md) | Project overview, mission, proposed capabilities, stack, and disclaimers |
| [PROJECT_CONTEXT.md](../PROJECT_CONTEXT.md) | Central context for developers and AI agents (confirmed vs. proposed decisions, hypotheses, boundaries) |
| [PROJECT_ROADMAP.md](../PROJECT_ROADMAP.md) | 13-phase frontend-first SDLC roadmap (Phase 00 through Phase 12) |
| [DEVELOPMENT_PROGRESS.md](../DEVELOPMENT_PROGRESS.md) | Live status tracker for phases, completed work, blockers, and verification |
| [AGENTS.md](../AGENTS.md) | Central governance and operating rules for AI coding agents |
| [CONTRIBUTING.md](../CONTRIBUTING.md) | Git workflow, branching, PR process, Definition of Ready, and Definition of Done |
| [SECURITY.md](../SECURITY.md) | Vulnerability disclosure, healthcare data privacy, and research safety principles |
| [LICENSE](../LICENSE) | MIT License (Copyright © 2026 Md Rakib Ali) |

## Phase-Aligned Documentation Directories

| Directory | Purpose | Responsible Phase(s) | Status |
| --- | --- | --- | --- |
| [01-discovery](./01-discovery/README.md) | Field research plans, user research, competitor analysis, data source mapping | Phase 01 | `COMPLETED` *(deferred field validation)* |
| [02-requirements](./02-requirements/README.md) | PRD, SRS, MVP scope, business rules, user stories, preliminary domain model | Phase 02 | `IN_REVIEW` |
| [03-design](./03-design/README.md) | Information architecture, route map, user flows, design system, Figma handoff, admin design | Phase 03 | `IN_REVIEW` |
| [04-engineering](./04-engineering/README.md) | Monorepo architecture, workspace setup, agent configuration, shared contracts, mock API, and test foundations | Phase 04–07 | `IN_PROGRESS` *(foundation and backend implemented locally; integration pending)* |
| [05-architecture](./05-architecture/README.md) | C4 diagrams, HLD/LLD, ERD, data dictionary, security architecture, OpenAPI spec *(current backend design lives in [backend/](./backend/ARCHITECTURE.md); this folder holds only a README)* | Phase 08–09 | `NOT_STARTED` |
| [06-testing](./06-testing/README.md) | Test strategy, QA plans, accessibility, performance, security, and UAT reports | Phase 10 | `NOT_STARTED` |
| [07-deployment](./07-deployment/README.md) | Cloudflare setup, production website, signed Android APK distribution, pilot launch | Phase 11 | `NOT_STARTED` |
| [08-operations](./08-operations/README.md) | Monitoring, backups, incident runbooks, data re-verification workflows | Phase 12 | `NOT_STARTED` |
| [09-governance](./09-governance/README.md) | Project governance, compliance reviews, moderation policies, ethics guidelines | Phase 00–12 | `NOT_STARTED` |
| [backend](./backend/ARCHITECTURE.md) | Implemented backend design: architecture, API routes/contracts, database schema/ER, authentication/authorization, environment variables, frontend-to-API mapping, backend progress (owner-controlled) | Backend phases | `IN_REVIEW` *(local implementation; external services unverified)* |
| [adr](./adr/README.md) | Architecture Decision Records (proposed, accepted, rejected, superseded) | Phase 00–12 | `IN_PROGRESS` |
| [audits](./audits/PRE_INTEGRATION_AUDIT.md) | Pre-integration audit, fix register, API coverage matrix and readiness decision | Pre-Phase 10 | `IN_REVIEW` |

## Documentation Principles

1. **Documentation-first:** Define scope, contracts, and architecture before writing application code.
2. **Honesty & Traceability:** Clearly separate confirmed decisions from proposed decisions, research hypotheses, and unvalidated assumptions.
3. **No Premature Artifacts:** Detailed phase documents are authored in their designated phases rather than created as empty placeholders.
4. **Safety & Privacy:** Never commit sensitive patient data, PII, unverified allegations, or secrets into repository documentation.
