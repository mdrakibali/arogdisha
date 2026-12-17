---
trigger: model_decision
description: Arogdisha security, privacy, server-only code, and client isolation requirements.
---

# 07 — Security & Privacy

## Purpose
Protect citizen privacy, reporter safety, authentication integrity, and secret hygiene across all phases.

## Mandatory Requirements
- **Public vs. Authenticated:** Keep public directory browsing anonymous; enforce **Google OAuth** server-side for contributions, corrections, reviews, and complaints.
- **Server-Side RBAC & Ownership:** Enforce role permissions (`User`, `Trusted Contributor`, `Verifier`, `Moderator`, `Admin`) and resource ownership (contributors may edit/withdraw only their own non-finalized submissions) on the server, never solely in UI state.
- **Input & Injection Defense:** Validate all inputs with Zod; sanitize/escape rendered user text (no `dangerouslySetInnerHTML`); enforce CSRF/origin checks and rate limiting on write routes.
- **PII & Medical Exclusion:** Never collect, store, or log patient medical records, prescriptions, NID numbers, or unnecessary personal identifiers; redact accidental PII in moderation; keep complaints strictly non-public.
- **Secrets & Audit:** Never commit `.env` files, OAuth secrets, DB strings, or signing keys; record immutable `AuditEvent`s for moderation, publication, takedown, and role-delegation actions.

## Prohibited Practices
- Checking permissions only in React components (`if (isAdmin)`) without server-side enforcement.
- Returning stack traces, internal SQL/DB errors, or complainant identities in API responses or logs.

## Verification & Related Docs
- **Check:** `security-reviewer` audit + `.agents/skills/security-audit/SKILL.md` checklist.
- **Related:** `SECURITY.md`, `docs/02-requirements/USER_ROLES.md`, `11-error-formatting-env.md`.

