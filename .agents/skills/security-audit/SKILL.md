---
name: security-audit
description: Audit authentication, RBAC, server-side ownership, PII/medical-record exclusion, and secret hygiene in Arogdisha. Use before approving backend, auth, moderation, or form-handling changes.
---

# Security Audit — Arogdisha

## Activation & Required Inputs
- **Activate when:** Reviewing or implementing auth (Google OAuth), RBAC, API endpoints, forms, uploads, moderation queues, dependencies, or Cloudflare/env configs.
- **Inputs:** Changed files, `SECURITY.md`, `docs/02-requirements/USER_ROLES.md`.
- **Authoritative Rules:** `.agents/rules/04-validation-zod.md`, `07-security-privacy.md`, `11-error-formatting-env.md`, `13-healthcare-data-moderation.md`.

## Step-by-Step Execution
1. **Auth & Session Gates:** Verify anonymous browsing is open while contributions, corrections, reviews, and complaints enforce Google OAuth server-side.
2. **RBAC & IDOR:** Verify server-side role checks (`User`, `Trusted Contributor`, `Verifier`, `Moderator`, `Admin`) and resource ownership (users can edit/withdraw only their own non-finalized contributions).
3. **Input, XSS, CSRF & Injection:** Verify Zod `safeParse` at server boundaries, no `dangerouslySetInnerHTML`, parameterized queries, and CSRF/rate-limit protections.
4. **PII & Medical Exclusion:** Confirm zero patient medical records, prescriptions, NIDs, or unredacted complainant identifiers in public responses or logs.
5. **Secrets & Dependencies:** Scan for `.env` files, keys, tokens, or risky dependencies; verify `.agents/mcp_config.json` contains zero credentials.

## Error, Verification & Deliverables
- **Fallback:** If a security check applies to a future phase (e.g., DB SQLi before Phase 08), mark it `NOT_APPLICABLE` for the current phase while verifying current boundaries.
- **Deliverables:** Severity-ranked security findings (`File:Line | Issue | Evidence | Remediation`) and `PASS | BLOCKED` status.
