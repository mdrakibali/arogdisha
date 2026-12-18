# Authentication & Authorization Design (Phase 05 Target)

- **Status:** `DESIGNED — Implemented in Phase 05`
- **Provider:** Better Auth (`drizzleAdapter(db, { provider: "pg" })`) with **Google OAuth** (`socialProviders.google`).
- **Public Access:** All published directory, price, schedule, and emergency contact `GET` endpoints are accessible without login (`Guest`).
- **Protected Writes:** Contributions, corrections, and reviews require Google OAuth (`User`).
- **Role Hierarchy:** `USER` < `TRUSTED_CONTRIBUTOR` < `VERIFIER` (category/upazila scoped via `role_delegations`) < `MODERATOR` < `ADMIN`.
- **Privilege Escalation Prevention:** Better Auth `databaseHooks.user.create.before` & `update.before` strip/reject client-supplied `role` changes; only `Admin` endpoints may grant/revoke roles or delegations, recorded in `audit_events`.

