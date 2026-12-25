# Project Context — Arogdisha (আরোগদিশা)

This document is the central context reference for developers, product contributors, and AI coding agents working on **Arogdisha**.

---

## 1. Product Identity

- **Product Name:** Arogdisha
- **Bengali Name:** আরোগদিশা
- **Repository Name:** `arogdisha` (Monorepo architecture)
- **Category:** HealthTech and CivicTech
- **Bengali Tagline:** সঠিক তথ্য, সুস্থতার পথে।
- **English Tagline:** Your direction to better healthcare.
- **License:** MIT (`Copyright (c) 2026 Md Rakib Ali`)
- **Initial Target Area:** Thakurgaon, Bangladesh (specifically **Thakurgaon 250-bed General Hospital** and its surrounding healthcare ecosystem)
- **Future Target Area:** Bangladesh
- **Platforms:** Public Website, Android Mobile Application, and Administration & Data Moderation Portal

---

## 2. Project Background & Vision

### Background

Navigating public and private healthcare in regional Bangladesh can be confusing for ordinary citizens, especially those traveling from rural areas or managing urgent care for family members. Missing schedules, unclear hospital layouts, opaque diagnostic pricing, and informal intermediaries create friction and financial strain.

### Product Vision

Arogdisha aims to serve as a trustworthy, Bengali-first civic healthcare navigation and transparency companion—making verified facility, service, pricing, and location information accessible to everyone, online and offline.

---

## 3. Decision & Evidence Classification

To prevent premature assumptions or fabricated claims, all project statements are classified below:

### Confirmed Decisions

- **Product identity & mission:** Independent citizen-centric healthcare navigation and transparency platform starting in Thakurgaon, Bangladesh.
- **Approved Research Deferral (2026-12-16):** The project owner has approved **Discovery Foundation (Phase 01 Milestone A)** and explicitly **deferred actual field research / Milestone B** until **Phase 07 — Admin Frontend and Product Validation**. Initial Phase 02 requirements and Phases 03–07 frontend prototypes will proceed as **assumption-driven**, subject to a **mandatory field & usability validation checkpoint before Phase 08 (Backend System Architecture) and Phase 11 (Production Release)**.
- **Repository structure:** Monorepo (`arogdisha`).
- **Development strategy:** Documentation-first, frontend-first, API-contract-first, security-conscious iterative SDLC.
- **Platforms:** Public Website and Administration & Data Moderation Portal *(Android Mobile Application deferred via proposed roadmap amendment)*
- **Phase 04B Web/Admin foundation:** npm Workspaces, Turborepo, ViNext, Tailwind CSS v4, shared shadcn/ui primitives, design tokens, Zod contracts, and mock API are implemented. ViNext local build and SSR runtime are verified; Cloudflare configs exist (`apps/*/cloudflare.config.ts`) but deployment compatibility remains unverified.
- **Implemented backend (local, [ADR-0002](./docs/adr/ADR-0002-backend-stack.md)):** `apps/api` (Hono, Drizzle with 32 tables and 3 migrations, Better Auth Google OAuth, R2 uploads, Wrangler config) plus `packages/contracts` and `packages/api-client`. Web/Admin pages (37 and 35 routes) use mock data only and are **not yet integrated** with the API; integration is the next, not-yet-approved phase. Unverified: live Google OAuth, an external Neon database, and the deployed same-site topology.
- **Complaints removed from scope:** the owner removed the Complaints module; it has no route, table, or contract and must not be re-introduced without an owner decision.
- **Android initial distribution *(Deferred)*:** Direct signed APK download via the official Arogdisha website rather than Google Play Store.
- **Medical & institutional boundary:** Not an official government app; not a medical diagnosis or prescription tool; blood banks publish transfusion services and service fees only (no blood sales).

### Confirmed Phase 04B Decisions

- **Monorepo tooling:** npm Workspaces, Turborepo, and strict TypeScript.
- **Web & Admin foundation:** ViNext with React, Tailwind CSS v4, shadcn/ui, Lucide icons, `Baloo Da 2` (BN), and `Manrope` (EN). Local production builds and SSR previews passed; production Cloudflare deployment is not validated.
- **Shared packages:** `packages/ui`, `packages/design-tokens`, `packages/contracts`, `packages/mock-api`, `packages/api-client`, and `packages/utils`.

### Proposed Decisions *(Pending Validation; backend stack items below are implemented locally and recorded in ADR-0002)*

- **Android *(Deferred)*:** React Native, Expo, Expo Router, NativeWind, Expo SQLite, Expo SecureStore (deferred until Web & Admin pilot progress).
- **Shared frontend:** TanStack Query, React Hook Form, and Zustand (when justified).
- **Backend:** Hono, TypeScript, REST API, OpenAPI, Modular Monolith Architecture.
- **Database:** Neon PostgreSQL (preferred over Cloudflare D1), Drizzle ORM, Cloudflare Hyperdrive.
- **Authentication:** Better Auth with Google OAuth (anonymous browsing; Google Auth required for contributions, corrections, reviews, and role-scoped operations; implemented locally, live OAuth unverified).
- **Infrastructure:** Cloudflare Workers, R2, DNS, CDN, rate limiting, WAF.
- **Directions:** `/map` shows places and turn-by-turn routes on OpenStreetMap ([ADR-0004](./docs/adr/ADR-0004-in-app-map-and-routing.md)). A place without a map point keeps a Google Maps link. `/nearby` shows a labelled straight-line distance worked out on the device ([ADR-0003](./docs/adr/ADR-0003-on-device-distance.md)).
- **Engineering tools:** ESLint, Prettier, and Vitest are configured and run locally. No CI workflow is configured (the GitHub Actions workflow and GitHub issue/PR templates were removed in commit `4e703dd`). Playwright, React Native Testing Library, and Maestro are not adopted.

### Research Hypotheses *(Unvalidated — To Be Tested in Phase 01)*

- Citizens in Thakurgaon face significant friction finding accurate hospital department locations, doctor schedules, and diagnostic prices.
- Clear navigation and transparent pricing can reduce dependency on informal brokers (*dalals*).
- Rural, elderly, and low-income users benefit from a Bengali-first, low-literacy-friendly UI and offline-capable Android app.
- Community-submitted corrections and updates can scale data freshness if gated by human moderation.

### Pending Validation

- Actual availability, format, and update frequency of hospital, doctor, diagnostic, and pharmacy data in Thakurgaon.
- User willingness to download and install an Android APK outside Google Play Store.
- Cloudflare deployment compatibility for ViNext; Expo/NativeWind and MapLibre if the Android track resumes; Better Auth, Neon, and Hyperdrive in their authorized later phases.
- Legal, privacy, and compliance requirements for publishing facility prices, user feedback, and harassment/incident reports in Bangladesh.

### Out-of-Scope Items

- Automated medical diagnosis, symptom checking, or clinical decision support.
- Prescriptions, telemedicine consultations, or electronic health records (EHR).
- Official government hospital management or booking integration (unless formally partnered in the future).
- Scraping or unauthorized access to restricted hospital internal systems.
- Publishing unverified allegations against identifiable individuals.

---

## 4. Target Audience

Preliminary segments to validate in Phase 01:

- Patients and patient family members / caregivers
- Rural, elderly, and low-income citizens
- People with limited digital literacy
- Nurses, healthcare workers, and community volunteers
- Diagnostic service providers and pharmacy operators
- Data moderators and administrators

---

## 5. Product Objectives & Proposed Capabilities

### Objectives

- Make healthcare information accessible to ordinary citizens.
- Reduce dependency on brokers and unnecessary intermediaries.
- Help patients navigate hospitals and healthcare facilities.
- Improve transparency around diagnostic test and medicine pricing.
- Improve access to doctor schedules and healthcare service information.
- Help citizens discover pharmacies and diagnostic centers with reliable location/navigation data.
- Enable safe reporting and correction of inaccurate information.
- Support community-driven information collection with human verification.
- Improve accessibility for rural, elderly, and low-income populations.

### Proposed Capabilities *(Candidates, Not Approved MVP)*

- Hospital directory and hospital navigation guide
- Department and service information
- Doctor directory and schedules
- Diagnostic center directory and test price comparison
- Pharmacy directory, medicine information, and price comparison
- Map and location-based discovery
- Emergency contact information
- Search and filtering
- Information correction requests and community data contribution
- Data verification and moderation
- Patient experience feedback and safe harassment/incident reporting
- Bengali-first accessible UI and offline information access
- Android APK distribution via the official website

---

## 6. Frontend-First Development Strategy

1. Define preliminary domain models and shared API contracts before frontend implementation.
2. Build Web, Android, and Admin frontends using mock data and mock API implementations.
3. Never embed business data directly inside UI components.
4. Keep frontend code strictly decoupled from database and server implementation details.
5. Validate UX, workflows, and moderation needs through frontend review. (Backend architecture and API are now implemented locally; live integration awaits owner approval.)
6. Recognize that frontend completion does not replace backend feasibility, security, and privacy engineering.

---

## 7. Data Collection, Verification & Security Principles

### Data & Verification

- **Human-in-the-loop:** Community contributions and correction requests must pass human moderation before public visibility.
- **Provenance & freshness:** Healthcare service and pricing records should track source and last-verified timestamps.
- **No fabricated data:** Never invent hospital statistics, interviews, prices, or verified records.

### Security & Privacy

- **Data minimization:** Do not collect patient medical records, NID numbers, or unnecessary PII.
- **Reporter safety:** Protect complainants and contributors from retaliation; never publish unverified allegations against identifiable individuals.
- **Clean boundaries:** Never expose server-only logic or credentials to client apps; never commit private research data.
- **Compliance gate:** Complete a legal and privacy compliance review before public pilot deployment.

---

## 8. Android Distribution Strategy

- Initial distribution will occur directly via HTTPS on the official Arogdisha website (not Google Play Store).
- Future release engineering (Phases 07 and 11) must address: signed release APKs, secure signing key management, SHA-256 checksum verification, release versioning and notes, clear Bengali installation instructions, update notifications, Android developer verification requirements, and secure update procedures.
- The public website must remain fully usable independently of the Android app.

---

## 9. Current Project Status & Open Questions

- **Current Status:** Pre-integration audit. Web and Admin pages are implemented against mock data; the Hono API, database schema, auth, and contracts are implemented and tested locally (see `docs/backend/DEVELOPMENT_PROGRESS.md`); no frontend-to-API integration or deployment has been done. Phase 01 Milestone B field validation remains deferred.
- **Open Questions:**
  1. What is the sustainable verification cadence for diagnostic prices and doctor schedules in Thakurgaon?
  2. Which MVP subset delivers the highest citizen value with manageable moderation overhead?
  3. What Cloudflare deployment configuration is required for ViNext in the deployment phase?
  4. What legal safeguards are required for patient experience feedback and harassment/incident reporting?
- **Pending Decisions:**
  - Formal MVP scope (Phase 02)
  - Cloudflare deployment configuration for ViNext, API, and same-site domain topology (Phase 11)
  - Approval to start frontend-to-API integration; response-envelope decision (bilingual `messageBn/messageEn` errors, `{items,page}` lists) and Admin UI language
  - Live Google OAuth and external Neon database verification

---

## 10. Authoritative References

- [README.md](./README.md)
- [PROJECT_ROADMAP.md](./PROJECT_ROADMAP.md)
- [DEVELOPMENT_PROGRESS.md](./DEVELOPMENT_PROGRESS.md)
- [AGENTS.md](./AGENTS.md)
- [CONTRIBUTING.md](./CONTRIBUTING.md)
- [SECURITY.md](./SECURITY.md)
- [docs/README.md](./docs/README.md)
