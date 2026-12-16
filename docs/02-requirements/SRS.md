# Software Requirements Specification (SRS) — Arogdisha

- **Document Status:** `IN_REVIEW` (Phase 02 — Assumption-Driven Baseline)
- **Purpose:** Canonical behavioral specification referencing canonical Phase 02 requirement documents without duplicating their full tables.

---

## 1. Introduction, Purpose & Scope

This SRS defines the expected software behavior of **Arogdisha (আরোগদিশা)** across its three interfaces (**Public Website**, **Android Mobile Application**, and **Administration & Moderation Portal**) for the initial **Thakurgaon** pilot (`Release 1.0`) and planned expansions (`Release 1.5`–`2.0`).

## 2. Terminology

- **Verified Record:** Public record approved by an authorized human moderator with source attribution and `last_verified_at`.
- **Stale Record:** Time-sensitive record (e.g., doctor schedule, diagnostic price) whose age exceeds the configured freshness window.
- **Unauthenticated Visitor (Guest):** Public citizen browsing without an account.

## 3. Overall Product Description & System Context

Arogdisha operates as an independent civic healthcare navigation and transparency platform. It consumes curated public registries (`DGHS`, `DGDA`), OpenStreetMap data, and human-moderated community corrections, serving Web and Android clients through a contract-first API boundary (mocked in Phases 04–07; backed by Hono + Neon PostgreSQL in Phases 08–10).

## 4. User Classes & Operating Environment

- **User Classes:** Defined in [USER_ROLES.md](./USER_ROLES.md) (`Guest`, `Registered User` [R1.5+], `Community Contributor`, `Moderator`, `Administrator`, `Super Administrator`).
- **Operating Environment:**
  - Public Web & Admin Portal: Modern mobile/desktop browsers on low-to-mid bandwidth connections, hosted on Cloudflare edge infrastructure (provisional).
  - Android App: Android 8.0+ (API 26+) entry-level smartphones with intermittent connectivity and local SQLite caching, distributed initially via signed APK from the official website.

## 5. Functional & Non-Functional Requirements References

- **Functional Behavior (`FR-001`–`FR-025`):** Defined in [FUNCTIONAL_REQUIREMENTS.md](./FUNCTIONAL_REQUIREMENTS.md) and prioritized in [MVP_SCOPE.md](./MVP_SCOPE.md) and [FEATURE_MATRIX.md](./FEATURE_MATRIX.md).
- **Non-Functional Targets (`NFR-001`–`NFR-024`):** Performance, accessibility (WCAG 2.2 AA target), security, privacy, reliability, maintainability, compatibility, and scalability defined in [NON_FUNCTIONAL_REQUIREMENTS.md](./NON_FUNCTIONAL_REQUIREMENTS.md).

## 6. External Interface Requirements

- **User Interfaces:** Bengali-first responsive Web UI, native Android UI, and desktop-friendly Admin Portal (designed in Phase 03).
- **API & Contract Interfaces:** Shared TypeScript/Zod request-response contracts summarized in [API_CONTRACT_OVERVIEW.md](./API_CONTRACT_OVERVIEW.md) (final OpenAPI in Phase 08).
- **External Services (Proposed):** MapLibre + OSM tile provider, Cloudflare Turnstile (abuse protection), and external link handoffs to device dialer (`16263`, `999`) and external map directions.

## 7. Data Requirements, Business Rules, Security, Privacy & Accessibility

- **Conceptual Data:** Technology-independent entities and lifecycle rules in [DOMAIN_MODEL.md](./DOMAIN_MODEL.md).
- **Business Rules (`BR-001`–`BR-029`):** Enforced across public visibility, verification, pricing, schedules, medicines, contributions, and admin in [BUSINESS_RULES.md](./BUSINESS_RULES.md).
- **Security, Privacy & Accessibility:** Governed by `NFR-006`–`NFR-015` and [SECURITY.md](../../SECURITY.md) (no patient medical records, no NIDs, no unverified personal allegations, optional GPS).

## 8. Platform-Specific & Error Handling Requirements

- **Public Website:** Hosts public discovery and the official signed APK download page (`FR-025`).
- **Android App:** Provides native SQLite offline caching (`FR-023`) and stale-cache indicators (`FR-024`).
- **Admin Portal:** Online-only authenticated moderation and entity management (`FR-019`–`FR-021`).
- **Error Handling:** All interfaces must present non-technical Bengali error messages, explicit empty states, and retry actions without exposing stack traces or internal server details.

## 9. Constraints, Dependencies, Assumptions & Validation

- **Constraints:** Frontend-first SDLC; provisional tech stack pending Phase 04 PoCs; no direct hospital IT integration.
- **Assumptions & Deferral:** Phase 02 baseline is assumption-driven due to owner-approved deferral of Phase 01 Milestone B field research to **Phase 07**.
- **Acceptance & Validation:** Governed by [ACCEPTANCE_CRITERIA.md](./ACCEPTANCE_CRITERIA.md) and the **mandatory Phase 07 validation checkpoint** before Phase 08 backend architecture and Phase 11 release.

## 10. Future Considerations

- Release `1.5` (DGDA medicine MRP, transliteration search, contributor tracking, PWA/update notices) and Release `2.0` (multi-district expansion, non-diagnostic Bengali voice/AI navigation).
