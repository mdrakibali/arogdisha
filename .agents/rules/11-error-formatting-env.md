# 11 — Error Handling, Formatting & Environment

## Purpose
Ensure consistent code formatting, user-safe error handling, and strict environment/secret hygiene.

## Mandatory Requirements
- Follow project Prettier and ESLint configurations; run formatting in **check mode** during review/verification.
- Handle expected errors with non-technical Bengali user-facing messages (`সংযোগে সমস্যা`, etc.) and a clear retry action; never expose stack traces or raw database errors.
- Validate required environment variables at server startup using Zod; keep server-only secrets out of `NEXT_PUBLIC_*` / client-exposed variables.
- Review Cloudflare Workers bindings (`wrangler` / `cloudflare.config`) against portability and least-privilege rules.

## Prohibited Practices
- Swallowing errors in empty `catch {}` blocks or returning `500` raw error strings to clients.
- Logging PII, OAuth tokens, or credentials to console or error-tracking services.
- Committing `.env`, `.env.local`, or real API tokens.

## Verification & Related Docs
- **Check:** Prettier check, ESLint, env-leak grep, and error-state UI review.
- **Related:** `07-security-privacy.md`, `14-testing-qa.md`.
