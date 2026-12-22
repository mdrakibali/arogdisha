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
1. **Auth & Session Gates:** Verify anonymous browsing is open while contributions, corrections, and reviews enforce Google OAuth server-side (Better Auth: cookie session, bearer/JWT, origin check on cookie writes in `apps/api/src/lib/auth/credentials.ts`, suspended-user rejection, same-site cookie topology, trusted origins/redirect allowlist).
2. **RBAC & IDOR:** Verify server-side role checks (`requireRole`/`requirePermission`, `assertResourceOwnership`, scoped delegation, last-admin guard) (`User`, `Trusted Contributor`, `Verifier`, `Moderator`, `Admin`) and resource ownership (users can edit/withdraw only their own non-finalized contributions).
3. **Input, XSS, CSRF & Injection:** Verify Zod `safeParse` at server boundaries, no `dangerouslySetInnerHTML`, parameterized queries, and CSRF/rate-limit/Turnstile protections (note: Turnstile and edge rate limits are not wired in code).
4. **PII & Medical Exclusion:** Confirm zero patient medical records, prescriptions, NIDs, or unredacted reporter/contributor identifiers (author email/ID) in public responses or logs; response mappers must whitelist fields.
5. **Secrets & Dependencies:** Scan for `.env` files, keys, tokens, or risky dependencies; verify `.agents/mcp_config.json` contains zero credentials; R2 upload validation (type, size, key naming); `wrangler.jsonc` has no secret `vars`; each environment has its own Hyperdrive/bucket.

## Error, Verification & Deliverables
- **Fallback:** `apps/api`, the database, and auth exist, so SQLi/IDOR/authz checks are applicable. Mark only genuinely absent surfaces (e.g., `apps/mobile`) `NOT_APPLICABLE`, and mark checks needing live Google/Neon/Cloudflare access `BLOCKED`.
- **Deliverables:** Severity-ranked security findings (`File:Line | Issue | Evidence | Remediation`) and `PASS | BLOCKED` status.
