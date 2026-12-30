# Architecture Decision Records (ADRs)

## Purpose

Records significant architectural and technical decisions made throughout the lifecycle of **Arogdisha**, including context, considered alternatives, rationale, consequences, and validation requirements.

## Status Conventions

| Status | Meaning |
| --- | --- |
| `PROPOSED` | Under evaluation; not yet validated or finalized |
| `ACCEPTED` | Validated (e.g., via PoC or architectural review) and approved for implementation |
| `REJECTED` | Evaluated and declined |
| `SUPERSEDED` | Replaced by a newer ADR |

> Proposed technologies are not marked as `ACCEPTED` until their relevant compatibility validation and formal ADR are completed. ViNext is accepted only for the local Web/Admin build and SSR runtime validated in Phase 04B, and the backend stack (ADR-0002) is accepted as implemented locally; Cloudflare deployment, live Google OAuth, and the external Neon database remain unverified.

## Index

| ID | Title | Status | Date |
| --- | --- | --- | --- |
| [ADR-0000](./ADR-0000-template.md) | ADR Template | `PROPOSED` (Template) | 2026-12-16 |
| [ADR-0001](./ADR-0001-vinext-web-admin-foundation.md) | Use ViNext for the Web/Admin Foundation | `ACCEPTED` | 2026-12-17 |
| [ADR-0002](./ADR-0002-backend-stack.md) | Backend Stack for the Arogdisha API | `ACCEPTED` *(implemented locally; deployment unverified)* | 2026-12-18 |
| [ADR-0003](./ADR-0003-on-device-distance.md) | Show Straight-Line Distance on the Device | `PROPOSED` *(partly replaced by ADR-0004)* | 2026-12-25 |
| [ADR-0004](./ADR-0004-in-app-map-and-routing.md) | Show the Map and the Way Inside Arogdisha | `ACCEPTED` *(implemented locally)* | 2026-12-25 |
| [ADR-0005](./ADR-0005-community-confirmed-times.md) | Publish Chamber Times That Local People Confirm | `ACCEPTED` *(implemented locally)* | 2026-12-25 |
| [ADR-0006](./ADR-0006-community-posts-and-blood-donors.md) | Community Posts and Volunteer Blood Donors | `ACCEPTED` *(implemented locally)* | 2026-12-30 |
| [ADR-0007](./ADR-0007-ai-doctor-finder.md) | Suggest a Medical Department with Workers AI | `ACCEPTED` *(implemented locally)* | 2026-12-30 |
| [ADR-0008](./ADR-0008-guided-tour-package.md) | Guide Newcomers with driver.js | `ACCEPTED` *(implemented locally)* | 2026-12-30 |
| [ADR-0009](./ADR-0009-donor-card-photo-cutout.md) | Cut the Donor Out of the Photo with Cloudflare Images | `ACCEPTED` *(implemented locally)* | 2026-12-30 |
| [ADR-0010](./ADR-0010-map-point-picker.md) | Pick a Place by Name or on the Map | `ACCEPTED` *(implemented locally)* | 2026-12-30 |
| [ADR-0011](./ADR-0011-publish-after-three-days.md) | Two Roles, and Low-Risk Changes That Publish After Three Days | `ACCEPTED` | 2026-12-30 |

## Responsible Development Phase

- **Phase 00–12** (template established in Phase 00; technical ADRs authored starting in Phase 04 and Phase 08)

## Current Completion Status

- `IN_PROGRESS` (technical decisions are recorded as their validation gates complete)

## Dependencies

- Phase 00 — Project Initialization & Documentation Foundation
