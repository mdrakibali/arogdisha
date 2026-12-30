# User Roles and Permission Model — Arogdisha

- **Document Status:** `IN_REVIEW` (Phase 02 — Reconciled with Phase 03 Design Baseline)
- **Role Architecture Note:** Public browsing is anonymous (`Guest`). Any contribution, correction, review, or complaint requires **Google Authentication** (`User`). The only operational role is `Admin` ([ADR-0011](../adr/ADR-0011-publish-after-three-days.md)). The earlier `Trusted Contributor`, `Verifier` and `Moderator` roles were removed on 2026-12-30.
- **Auth Technology Note:** Better Auth with Google OAuth remains a **proposed** technology pending Phase 04/08 compatibility validation.

---

## 1. Role Definitions

| Role | Target Release | Purpose | Auth Required |
| --- | --- | --- | --- |
| **Guest (Anonymous Visitor)** | `1.0` | Unauthenticated citizen browsing all published healthcare directories, guides, prices, reviews, and emergency contacts | No |
| **User (Google-Authenticated)** | `1.0` | Authenticated citizen submitting entity contributions, corrections, ratings/reviews, and complaints, and tracking/editing/withdrawing/resubmitting own submissions | Yes (Google OAuth) |
| **Admin** | `1.0` | Full content management, source management, review of submissions and reviews, takedowns, sensitive complaint oversight, and full audit log access | Yes (Admin Portal + MFA recommended) |
| **Verified Service Provider** *(Evaluated / Institution Rep)* | `1.0+` | Scoped institution representative proposing updates to their claimed/verified listing (shown in Figma `D19` as *Institution representative*, still gated by moderation) | Yes |

---

## 2. Role–Permission Matrix

| Capability | Guest | User | Admin |
| --- | --- | --- | --- |
| Browse published hospitals, doctors, clinics/diagnostics, blood banks, pharmacies, ambulances, reviews, emergency contacts | Allow | Allow | Allow |
| Submit entity contribution (6 categories), correction, rating/review, or complaint | Deny (Prompt Google Login) | Allow | Allow |
| Track, edit, withdraw, and resubmit own pending/rejected contributions | Deny | Allow | Allow |
| View `PENDING` / `DRAFT` records & moderation queues | Deny | Own only | Allow |
| Verify evidence & routine directory updates (assigned category/area) | Deny | Deny | Allow |
| Approve / Reject / Redact reviews & entity submissions and publish records | Deny | Deny | Allow |
| Access restricted complaint moderation queue | Deny | Own only | Allow |
| Archive / Delete records, manage roles, view full audit logs | Deny | Deny | Allow |

---

## 3. Privilege Escalation & Audit Rules

- Public Website routes must never expose Admin Portal routes or privilege-assignment APIs.
- `User` accounts cannot give themselves the `Admin` role; only an `Admin` may grant or revoke it.
- Every role change, publication, rejection, takedown, and sensitive complaint access must record an immutable `AuditEvent` (`BR-028`).
