# User Roles and Permission Model — Arogdisha

- **Document Status:** `IN_REVIEW` (Phase 02 — Reconciled with Phase 03 Design Baseline)
- **Role Architecture Note:** Public browsing is anonymous (`Guest`). Any contribution, correction, review, or complaint requires **Google Authentication** (`User`). Operational roles include `Trusted Contributor`, `Verifier`, `Moderator`, and `Admin` (mapped to Figma `D19` labels: *Public contributor*, *Trusted verifier*, *Institution representative* [proposed/scoped], and *Admin*).
- **Auth Technology Note:** Better Auth with Google OAuth remains a **proposed** technology pending Phase 04/08 compatibility validation.

---

## 1. Role Definitions

| Role | Target Release | Purpose | Auth Required |
| --- | --- | --- | --- |
| **Guest (Anonymous Visitor)** | `1.0` | Unauthenticated citizen browsing all published healthcare directories, guides, prices, reviews, and emergency contacts | No |
| **User (Google-Authenticated)** | `1.0` | Authenticated citizen submitting entity contributions, corrections, ratings/reviews, and complaints, and tracking/editing/withdrawing/resubmitting own submissions | Yes (Google OAuth) |
| **Trusted Contributor** | `1.0` | Delegated contributor (e.g., vetted community volunteer or scoped representative) whose submissions are prioritized or scoped by category/upazila; still subject to verification/publication rules | Yes (Google OAuth + Delegation) |
| **Verifier** | `1.0` | Delegated domain/area verifier who checks evidence, sources, and routine directory updates for assigned categories/upazilas without full admin system control | Yes (Google OAuth / Admin Portal) |
| **Moderator** | `1.0` | Reviews pending entity contributions, edits, public reviews, and restricted complaints; redacts PII; approves or rejects with reason | Yes (Admin Portal) |
| **Admin** | `1.0` | Full content management, source management, contributor/verifier delegation, takedowns, sensitive complaint oversight, and full audit log access | Yes (Admin Portal + MFA recommended) |
| **Verified Service Provider** *(Evaluated / Institution Rep)* | `1.0+` | Scoped institution representative proposing updates to their claimed/verified listing (shown in Figma `D19` as *Institution representative*, still gated by moderation) | Yes |

---

## 2. Role–Permission Matrix

| Capability | Guest | User | Trusted Contributor | Verifier | Moderator | Admin |
| --- | --- | --- | --- | --- | --- | --- |
| Browse published hospitals, doctors, clinics/diagnostics, blood banks, pharmacies, ambulances, reviews, emergency contacts | Allow | Allow | Allow | Allow | Allow | Allow |
| Submit entity contribution (6 categories), correction, rating/review, or complaint | Deny (Prompt Google Login) | Allow | Allow | Allow | Allow | Allow |
| Track, edit, withdraw, and resubmit own pending/rejected contributions | Deny | Allow | Allow | Allow | Allow | Allow |
| View `PENDING` / `DRAFT` records & moderation queues | Deny | Own only | Own only | Assigned scope | Allow | Allow |
| Verify evidence & routine directory updates (assigned category/area) | Deny | Deny | Limited (Propose) | Allow (Scoped) | Allow | Allow |
| Approve / Reject / Redact reviews & entity submissions and publish records | Deny | Deny | Deny | Scoped / Pre-publish check | Allow | Allow |
| Access restricted complaint moderation queue | Deny | Own only | Own only | Deny | Allow (Assigned) | Allow |
| Archive / Delete records, manage roles & delegate `Trusted Contributor` / `Verifier`, view full audit logs | Deny | Deny | Deny | Deny | Limited (Flag) | Allow |

---

## 3. Privilege Escalation & Audit Rules

- Public Website routes must never expose Admin Portal routes or privilege-assignment APIs.
- `User`, `Trusted Contributor`, `Verifier`, and `Moderator` accounts cannot self-assign higher roles; only `Admin` may grant or revoke elevated permissions (Figma `D19`).
- Every role change, delegation, publication, rejection, takedown, and sensitive complaint access must record an immutable `AuditEvent` (`BR-028`).
