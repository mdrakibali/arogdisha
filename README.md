# Arogdisha (আরোগদিশা)

**সঠিক তথ্য, সুস্থতার পথে।**  
*Your direction to better healthcare.*

> **Project Status:** Phase 04B — Frontend Engineering Foundation (`IN_REVIEW`). ViNext Web/Admin workspaces, shared UI/tokens/contracts/mock API, and basic CI are implemented; Figma page implementation has not started. Phase 01 Milestone B field validation remains deferred to Phase 07.
> No live deployment exists yet.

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

- **Active Phase 04B foundation:** npm Workspaces, Turborepo, strict TypeScript, ViNext for Web/Admin, Tailwind CSS v4, shared shadcn/ui, semantic design tokens, Zod contracts, mock API, ESLint, Prettier, Vitest, and GitHub Actions.
- **Android Application (deferred):** React Native, Expo, Expo Router, NativeWind, Expo SQLite, Expo SecureStore.
- **Shared Frontend (later phases):** TanStack Query, React Hook Form, Zustand (when justified), and production API client.
- **Backend:** Hono, TypeScript, REST API, OpenAPI, Modular Monolith Architecture
- **Database:** Neon PostgreSQL (preferred over Cloudflare D1 for relational/geospatial needs), Drizzle ORM, Cloudflare Hyperdrive
- **Authentication:** Better Auth
- **Infrastructure:** Cloudflare Workers, Cloudflare R2, Cloudflare DNS, Cloudflare CDN, Cloudflare Turnstile, Cloudflare rate limiting & WAF
- **Maps:** MapLibre, OpenStreetMap data, production-appropriate tile provider
- **Engineering & QA:** GitHub Actions, ESLint, Prettier, Vitest, Playwright, React Native Testing Library, Maestro, Figma

The ViNext foundation is verified for local production builds and SSR previews. Cloudflare deployment, backend, database, authentication, Android, and product-page implementation remain outside this phase.

---

## Development Methodology

Arogdisha follows a **documentation-first, frontend-first, API-contract-first, security-conscious, iterative SDLC**:

1. Establish documentation, governance, and safety boundaries (**Phase 00**, completed).
2. Validate problems and data sources through field discovery (**Phase 01**).
3. Define requirements, MVP scope, and preliminary domain models (**Phase 02**).
4. Design Bengali-first, accessible UI/UX flows (**Phase 03**).
5. Validate and initialize the monorepo foundation, shared contracts, mock APIs, and authorized frontend applications (**Phases 04–07**; mobile deferred).
6. Finalize backend architecture, implement APIs/database, integrate, test, and launch the Thakurgaon pilot (**Phases 08–12**).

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
