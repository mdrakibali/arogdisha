---
name: security-audit
description: Audit authentication, RBAC, server-side ownership, PII/medical-record exclusion, and secret hygiene in Arogdisha. Use before approving backend, auth, moderation, or form-handling changes.
---

# Security Audit — Arogdisha

Enforce `.agents/rules/11-error-formatting-env.md`, `13-healthcare-data-moderation.md`, and `SECURITY.md`:

1. **Auth Boundaries:** Verify anonymous public browsing works without login, while contributions, corrections, reviews, and complaints enforce Google OAuth server-side.
2. **RBAC & Ownership:** Verify server-side enforcement for `User`, `Trusted Contributor`, `Verifier`, `Moderator`, and `Admin`—including resource ownership for editing/withdrawing own contributions (`BR-034`) and Admin-only delegation (`D19`).
3. **Healthcare & PII Minimization:** Confirm zero patient medical records, prescriptions, NID numbers, or unredacted reporter phone/email fields in public APIs or logs.
4. **Secret & Config Hygiene:** Confirm zero `.env` files, OAuth secrets, DB strings, or signing keys in source, client bundles, `.agents/mcp_config.json`, or PRs.
5. **Input & Error Safety:** Verify Zod validation on server boundaries and non-technical Bengali errors without stack traces.
