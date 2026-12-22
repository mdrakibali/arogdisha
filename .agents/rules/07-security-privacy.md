---
trigger: model_decision
description: Arogdisha security, privacy, server-only code, and client isolation requirements.
---

# 07 — Security & Privacy

## Purpose
Protect citizen privacy, reporter safety, authentication integrity, and secret hygiene across all phases.

## Mandatory Requirements
- **Public vs. Authenticated:** Keep public directory browsing anonymous; enforce **Google OAuth** server-side for contributions, corrections, and reviews.
- **Server-Side RBAC & Ownership:** Enforce role permissions (`User`, `Trusted Contributor`, `Verifier`, `Moderator`, `Admin`) and resource ownership (contributors may edit/withdraw only their own non-finalized submissions) on the server, never solely in UI state.
- **Input & Injection Defense:** Validate all inputs with Zod; sanitize/escape rendered user text (no `dangerouslySetInnerHTML`); enforce CSRF/origin checks and rate limiting on write routes.
- **PII & Medical Exclusion:** Never collect, store, or log patient medical records, prescriptions, NID numbers, or unnecessary personal identifiers; redact accidental PII in moderation. Never publish unverified allegations against identifiable individuals through reviews or contributions. The Complaints module is removed from current scope (no route, table, or contract) and must not be re-introduced without an owner decision.
- **Secrets & Audit:** Never commit `.env` files, OAuth secrets, DB strings, or signing keys; record immutable `AuditEvent`s for moderation, publication, takedown, and role-delegation actions.

## Better Auth, Sessions & Transport (`apps/api`)
- Authentication is Better Auth with Google OAuth (`apps/api/src/lib/auth/`); middleware is `optionalAuth` / `requireAuth` / `requireRole` / `requirePermission` / `activeDelegationFor` / `delegatedScopeFilter` / `assertResourceOwnership` (`apps/api/src/middleware/`). Never hand-roll sessions.
- **Cookie sessions require a same-site topology:** the session cookie is `httpOnly`, `SameSite=Lax`, host-only, and `Secure` on HTTPS. Web, Admin, and API must be same-site (e.g., `arogdisha.org`, `admin.arogdisha.org`, `api.arogdisha.org`) or the browser will not send it. Do not weaken to `SameSite=None` or add `crossSubDomainCookies` without an owner decision and an ADR. Deployed topology is **unverified** until a staging check passes.
- Keep `CORS_ALLOWED_ORIGINS` and Better Auth trusted origins as explicit origin lists (no `*` with credentials); cookie-authenticated write routes must pass the origin check (`requireCookieWriteOrigin` in `apps/api/src/lib/auth/credentials.ts`). Redirect/callback targets must be validated against trusted origins.
- Bearer/JWT transport (short-lived JWT, JWKS) is for non-cookie clients only; JWT verification must re-check the user's current `status` and role in the database (no trust in token claims alone).
- Suspended users (`status !== "ACTIVE"`) must be rejected by session creation, `requireRole`, and `requirePermission`; suspension revokes sessions.
- Review/contribution responses must whitelist author fields: expose a display name only when the contract allows it, never email, user ID, or other PII.
- Secrets (`BETTER_AUTH_SECRET` >= 32 chars, `GOOGLE_CLIENT_SECRET`) are Wrangler secrets, never `vars` or committed files.

## Prohibited Practices
- Checking permissions only in React components (`if (isAdmin)`) without server-side enforcement.
- Returning stack traces, internal SQL/DB errors, or reporter/contributor identities beyond what the contract whitelists in API responses or logs.
- Trusting client-held state (e.g., the Web demo session in `localStorage`) as authentication, or shipping an unguarded Admin UI at integration.

## Verification & Related Docs
- **Check:** `security-reviewer` audit + `.agents/skills/security-audit/SKILL.md` checklist; `apps/api/tests/auth-rbac.test.ts`, `auth-transport.test.ts`.
- **Related:** `SECURITY.md`, `docs/backend/AUTHENTICATION.md`, `docs/backend/AUTHORIZATION.md`, `docs/backend/SECURITY.md`, `docs/02-requirements/USER_ROLES.md`, `11-error-formatting-env.md`, `18-backend-architecture.md`.

