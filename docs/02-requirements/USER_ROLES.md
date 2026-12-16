# User Roles and Permission Model — Arogdisha

- **Document Status:** `IN_REVIEW` (Phase 02)
- **MVP Minimization Note:** Release `1.0` minimizes privileged roles to **Guest** (public), **Moderator**, **Administrator**, and **Super Administrator**. `Registered User` and `Verified Service Provider` are deferred to Release `1.5+`.
- **Auth Technology Note:** Better Auth remains a **proposed** technology pending Phase 04/08 compatibility validation.

---

## 1. Role Definitions

| Role | Target Release | Purpose | Auth Required |
| --- | --- | --- | --- |
| **Guest** | `1.0` | Unauthenticated citizen browsing public healthcare info and submitting Turnstile-protected correction flags | No |
| **Community Contributor** | `1.0` (anonymous) / `1.5` (tracked) | Submits structured facility/price/schedule updates | No (R1.0) / Optional (R1.5) |
| **Registered User** | `1.5` | Optional citizen account for tracking submitted corrections | Yes |
| **Moderator** | `1.0` | Reviews pending submissions, verifies evidence, approves/rejects/redacts updates, and manages published records | Yes (Admin Portal) |
| **Administrator** | `1.0` | Full content management, source management, archival, and moderator coordination (cannot alter Super Admin security policies) | Yes (Admin Portal) |
| **Super Administrator** | `1.0` | System governance, role/permission assignment, security/audit review | Yes (Admin Portal + MFA recommended) |
| **Verified Service Provider** *(Future)* | `1.5+` (evaluated) | Diagnostic/pharmacy operator submitting verified rate cards into moderation queue | Yes |

---

## 2. Role–Permission Matrix

| Capability | Guest | Contributor (R1.5) | Moderator | Administrator | Super Admin |
| --- | --- | --- | --- | --- | --- |
| Browse published hospitals, doctors, diagnostics, pharmacies, emergency contacts | Allow | Allow | Allow | Allow | Allow |
| Submit correction request (Turnstile-protected) | Allow | Allow | Allow | Allow | Allow |
| Track own submission status | No | Allow (R1.5) | Allow | Allow | Allow |
| View `PENDING` / `DRAFT` records & moderation queue | Deny | Deny | Allow | Allow | Allow |
| Approve / Reject / Redact submissions & publish records | Deny | Deny | Allow | Allow | Allow |
| Archive / Delete records & manage sources | Deny | Deny | Limited (Flag) | Allow | Allow |
| View confidential safety/harassment reports (R1.5+) | Deny | Deny | Restricted (Assigned) | Allow | Allow |
| Manage Moderator/Admin roles & view full audit logs | Deny | Deny | Deny | Deny (view own/mod logs) | Allow |

---

## 3. Privilege Escalation & Audit Rules

- Public Web and Android apps must never expose Admin Portal routes or privilege-assignment APIs.
- Moderators cannot self-assign `Administrator` or `Super Administrator` roles.
- Every role change, publication, rejection, and sensitive report access must record an `AuditEvent` (`BR-028`).
