# Arogdisha (আরোগদিশা)

**সঠিক তথ্য, সুস্থতার পথে।**  
*Your direction to better healthcare.*

> **Project Status:** Pre-integration audit. The Web (37 routes) and Admin (35 routes) ViNext apps are implemented locally against **mock data only**; the Hono API (`apps/api`: Drizzle schema with 32 tables and 3 migrations, Better Auth Google OAuth, R2 uploads, Cloudflare Worker config) and shared `contracts`/`api-client` packages are implemented and tested locally. **Web/Admin are not yet integrated with the API**; actual integration is the next phase and is not yet approved. Live Google OAuth, an external Neon database, and any deployed topology are unverified. No CI workflow is configured (it was removed in commit `4e703dd`); checks run locally. Phase 01 Milestone B field validation remains deferred. No live deployment exists yet.
> See [DEVELOPMENT_PROGRESS.md](./DEVELOPMENT_PROGRESS.md) and [docs/backend/DEVELOPMENT_PROGRESS.md](./docs/backend/DEVELOPMENT_PROGRESS.md) for tracked status.

---

## Introduction

**Arogdisha (আরোগদিশা)** is an independent, citizen-centric HealthTech and CivicTech initiative focused on improving access to reliable, understandable healthcare navigation and service transparency in Bangladesh.

The initial geographical focus is **Thakurgaon, Bangladesh**, centered on **Thakurgaon 250-bed General Hospital** and its surrounding diagnostic centers, pharmacies, and healthcare ecosystem, with a long-term vision to expand across Bangladesh.

---

## Product Mission

To empower ordinary citizens—especially rural, elderly, and low-income patients and their families—with trustworthy, Bengali-first healthcare facility, service, pricing, and navigation information so they can make informed decisions with less confusion and reduced reliance on informal intermediaries.

---

## Problem Overview

*(Note: The following problem statements represent initial product hypotheses that will be investigated and validated during Phase 01 — Product Discovery and Research.)*

Patients and caregivers navigating local healthcare ecosystems often face:

- Fragmented or outdated information about hospital departments, doctor schedules, and available services.
- Lack of price transparency for diagnostic tests across nearby diagnostic centers.
- Difficulty locating verified pharmacies, emergency contacts, and physical facilities.
- Physical and informational complexity inside large public hospitals, which can increase dependency on brokers (*dalals*) and unnecessary intermediaries.
- Limited digital accessibility for Bengali-first, low-literacy, elderly, or low-connectivity users.

---

## Proposed Solution

Arogdisha proposes a multi-platform, human-verified healthcare information platform featuring:

- **Clear facility & hospital navigation guides** in plain Bengali.
- **Structured directories** for hospital departments, doctors, diagnostic centers, and pharmacies.
- **Transparent diagnostic test and medicine price comparisons** with source attribution and verification timestamps.
- **Map and location-based discovery** alongside offline-capable access for low-connectivity areas.
- **Safe community contribution and correction workflows** backed by human moderation before publication.

---

## Target Users

*(Preliminary user segments to be validated during Product Discovery)*

- Patients and their family members / caregivers
- Rural, elderly, and low-income citizens
- Citizens with limited digital literacy
- Nurses, healthcare workers, and community volunteers
- Diagnostic service providers and pharmacy operators
- Data moderators and platform administrators

---

## Proposed Product Capabilities

*(Candidate capabilities — final MVP scope will be determined in Phase 02 after discovery and feasibility analysis)*

- Hospital directory and step-by-step hospital navigation guide
- Department and service information
- Doctor directory and consultation schedules
- Diagnostic center directory and diagnostic test price comparison
- Pharmacy directory, medicine information, and price comparison
- Map and location-based discovery
- Emergency contact directory
- Search and filtering
- Information correction requests and community data contribution
- Human data verification and moderation workflows
- Patient experience feedback and safe harassment/incident reporting
- Bengali-first accessible UI and offline information access
- Direct Android APK distribution through the official Arogdisha website

---

## Supported Platforms & Interfaces

1. **Public Website** — Independently usable web platform for citizens, also serving as the official distribution channel for the Android APK.
2. **Android Mobile Application** — Native-feeling mobile experience with offline information access for field and low-connectivity use.
3. **Administration & Data Moderation Portal** — Internal interface for verifying community submissions, managing facility/price records, and handling safety reports.

---

## Initial Geographical Focus

- **Phase 1 Pilot Focus:** Thakurgaon, Bangladesh — specifically **Thakurgaon 250-bed General Hospital** and its surrounding healthcare ecosystem.
- **Future Expansion:** Broader districts across Bangladesh, contingent on pilot validation and operational sustainability.

---

## Technology Stack

- **Implemented (local):** npm Workspaces, Turborepo, strict TypeScript, ViNext for Web/Admin, Tailwind CSS v4, shared shadcn/ui, semantic design tokens, Zod contracts, `@arogdisha/api-client`, mock API, ESLint, Prettier, and Vitest. Fonts: `Baloo Da 2` (Bengali) and `Manrope` (English).
- **Android Application (deferred):** React Native, Expo, Expo Router, NativeWind, Expo SQLite, Expo SecureStore.
- **Shared Frontend (not installed; pending owner approval):** TanStack Query, React Hook Form, Zustand (when justified).
- **Backend (implemented in `apps/api`):** Hono + `@hono/zod-openapi`, TypeScript, REST API, OpenAPI, Modular Monolith Architecture ([ADR-0002](./docs/adr/ADR-0002-backend-stack.md))
- **Database (schema implemented; external Neon database not yet verified):** Neon PostgreSQL (preferred over Cloudflare D1 for relational/geospatial needs), Drizzle ORM, Cloudflare Hyperdrive
- **Authentication (implemented locally; live Google OAuth unverified):** Better Auth with Google OAuth
- **Infrastructure (Worker config present; deployment unverified):** Cloudflare Workers, Cloudflare R2; Cloudflare DNS, CDN, Turnstile, and rate limiting/WAF are planned and not yet wired
- **Maps:** MapLibre, OpenStreetMap data, production-appropriate tile provider
- **Engineering & QA:** ESLint, Prettier, Vitest (local; no CI workflow configured), Figma. Playwright, React Native Testing Library, and Maestro are not adopted.

The ViNext apps are verified for local production builds and SSR previews, and the API for local tests and a Wrangler dry-run build. Cloudflare deployment, live Google OAuth, an external Neon database, frontend-to-API integration, and the Android app remain unverified or not started.

---

## Development Methodology

Arogdisha follows a **documentation-first, frontend-first, API-contract-first, security-conscious, iterative SDLC**:

1. Establish documentation, governance, and safety boundaries (**Phase 00**, completed).
2. Validate problems and data sources through field discovery (**Phase 01**).
3. Define requirements, MVP scope, and preliminary domain models (**Phase 02**).
4. Design Bengali-first, accessible UI/UX flows (**Phase 03**).
5. Validate and initialize the monorepo foundation, shared contracts, mock APIs, and authorized frontend applications (**Phases 04–07**; mobile deferred).
6. Backend architecture and API/database implementation exist locally (**Phases 08–09**, tracked in `docs/backend/`); next are owner-approved API integration, QA, deployment, and the Thakurgaon pilot (**Phases 10–12**).

---

## Documentation Index

- [Central Documentation Index](./docs/README.md)
- [Project Context](./PROJECT_CONTEXT.md)
- [Project Roadmap](./PROJECT_ROADMAP.md)
- [Development Progress](./DEVELOPMENT_PROGRESS.md)
- [AI Agent Governance](./AGENTS.md)
- [Contributing Guide](./CONTRIBUTING.md)
- [Security & Privacy Policy](./SECURITY.md)

---

## Contributing

Contributions are welcome once the repository transitions into active discovery and engineering phases. Please review [CONTRIBUTING.md](./CONTRIBUTING.md), [AGENTS.md](./AGENTS.md), and [SECURITY.md](./SECURITY.md) before opening issues or pull requests.

**Important:** Never submit sensitive patient medical records, national ID numbers, or unverified personal allegations in issues or pull requests.

---

## Medical & Institutional Disclaimer

- **Independent Platform:** Arogdisha is an independent civic technology initiative. It is **not** an official government hospital application, nor is it affiliated with or endorsed by Thakurgaon 250-bed General Hospital or any government health authority unless explicitly stated in future verified partnerships.
- **Not Medical Advice:** Arogdisha does **not** provide medical diagnosis, clinical triage, prescriptions, or treatment recommendations. It is not a substitute for professional medical advice, diagnosis, or treatment.

---

## License

This project is licensed under the **MIT License** — see [LICENSE](./LICENSE) for details (`Copyright (c) 2026 Md Rakib Ali`).
