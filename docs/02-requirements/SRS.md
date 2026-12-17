# Software Requirements Specification (SRS) — Arogdisha

- **Document Status:** `IN_REVIEW` (Phase 02 — Assumption-Driven Baseline)
- **Purpose:** Canonical behavioral specification referencing canonical Phase 02 requirement documents without duplicating their full tables.

---

## 1. Introduction, Purpose & Scope

This SRS defines the expected software behavior of **Arogdisha (আরোগদিশা)** across its active Release `1.0` interfaces (**Public Website** and **Administration & Moderation Portal**) for **Thakurgaon district only**. **Android Mobile Application** development and APK distribution are **deferred** (`PROPOSED` roadmap amendment).

## 2. Terminology

- **Verified Record:** Public record approved by an authorized human moderator with source attribution and `last_verified_at`.
- **Stale Record:** Time-sensitive record (e.g., doctor chamber schedule, diagnostic test price, blood bank service fee) whose age exceeds the configured freshness window.
- **Unauthenticated Visitor (Guest):** Public citizen browsing without an account.
- **Authenticated Contributor (`User`):** Citizen signed in via Google OAuth to submit contributions, corrections, reviews, or complaints.

## 3. Overall Product Description & System Context

Arogdisha operates as an independent civic healthcare navigation and transparency platform. It consumes curated public registries (`DGHS`, `DGDA`) and human-moderated community contributions, serving Web and Admin clients through a contract-first API boundary (mocked in Phases 04–07; backed by Hono + Neon PostgreSQL in Phases 08–10).

## 4. User Classes & Operating Environment

- **User Classes:** Defined in [USER_ROLES.md](./USER_ROLES.md) (`Guest`, `User` [Google-authenticated], `Trusted Contributor`, `Verifier`, `Moderator`, `Admin`).
- **Operating Environment:**
  - Public Web & Admin Portal: Modern mobile/desktop browsers on low-to-mid bandwidth connections, hosted on Cloudflare edge infrastructure (provisional).
  - Android App *(Deferred)*: Deferred to a future release pending Web & Admin pilot validation.

## 5. Functional & Non-Functional Requirements References

- **Functional Behavior (`FR-001`–`FR-031`):** Defined in [FUNCTIONAL_REQUIREMENTS.md](./FUNCTIONAL_REQUIREMENTS.md) and prioritized in [MVP_SCOPE.md](./MVP_SCOPE.md) and [FEATURE_MATRIX.md](./FEATURE_MATRIX.md).
- **Non-Functional Targets (`NFR-001`–`NFR-026`):** Performance, accessibility (WCAG 2.2 AA target), security, privacy, reliability, maintainability, compatibility, and scalability defined in [NON_FUNCTIONAL_REQUIREMENTS.md](./NON_FUNCTIONAL_REQUIREMENTS.md).

## 6. External Interface Requirements

- **User Interfaces:** Bengali-first responsive Web UI (`1440px` / `768px` / `390px`) and desktop-first emerald-sidebar Admin Portal (designed in Phase 03).
- **API & Contract Interfaces:** Shared TypeScript/Zod request-response contracts summarized in [API_CONTRACT_OVERVIEW.md](./API_CONTRACT_OVERVIEW.md) (final OpenAPI in Phase 08).
- **External Services (Proposed):** Google OAuth (contributor/review/complaint authentication), external link handoffs to device dialer (`16263`, `999`, local facilities/ambulances), and external **Google Maps** direction links (no embedded map, fabricated distance, or ETA).

## 7. Data Requirements, Business Rules, Security, Privacy & Accessibility

- **Conceptual Data:** Technology-independent entities and lifecycle rules in [DOMAIN_MODEL.md](./DOMAIN_MODEL.md).
- **Business Rules (`BR-001`–`BR-037`):** Enforced across public visibility, verification, pricing, multi-chamber schedules, blood bank service fees, medicines, contributions, approved-only ratings, separate complaint moderation, and admin in [BUSINESS_RULES.md](./BUSINESS_RULES.md).
- **Security, Privacy & Accessibility:** Governed by `NFR-006`–`NFR-015` and [SECURITY.md](../../SECURITY.md) (no patient medical records, no NIDs, no unverified personal allegations, anonymous browsing preserved).

## 8. Platform-Specific & Error Handling Requirements

- **Public Website:** Hosts public discovery, external Google Maps directions, Google-authenticated contribution/review/complaint flows, and contributor account tracking (`FR-028`–`FR-030`). *(Signed APK download page `FR-025` is deferred with Android.)*
- **Android App:** *(Deferred)* SQLite offline caching (`FR-023`) is deferred to the Android track.
- **Admin Portal:** Online-only authenticated entity CRUD, verification, contributor delegation, separate review/complaint moderation queues, and audit logging (`FR-019`–`FR-021`, `FR-031`).
- **Error Handling:** All interfaces must present non-technical Bengali error messages, explicit empty states, and retry actions without exposing stack traces or internal server details.

## 9. Constraints, Dependencies, Assumptions & Validation

- **Constraints:** Frontend-first SDLC; provisional tech stack pending Phase 04 PoCs; no direct hospital IT integration.
- **Assumptions & Deferral:** Phase 02 baseline is assumption-driven due to owner-approved deferral of Phase 01 Milestone B field research to **Phase 07**.
- **Acceptance & Validation:** Governed by [ACCEPTANCE_CRITERIA.md](./ACCEPTANCE_CRITERIA.md) and the **mandatory Phase 07 validation checkpoint** before Phase 08 backend architecture and Phase 11 release.

## 10. Future Considerations

- Release `1.5` (DGDA medicine MRP, transliteration search, contributor tracking, PWA/update notices) and Release `2.0` (multi-district expansion, non-diagnostic Bengali voice/AI navigation).
