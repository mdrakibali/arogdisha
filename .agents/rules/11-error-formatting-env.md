---
trigger: model_decision
description: Error handling, environment ownership, secrets, and runtime-specific configuration boundaries across workspaces.
---

# 11 — Error Handling, Formatting & Environment

## Purpose
Ensure consistent code formatting, user-safe error handling, and strict environment/secret hygiene.

## Mandatory Requirements
- Follow project Prettier and ESLint configurations; run formatting in **check mode** during review/verification.
- Handle expected errors with non-technical Bengali user-facing messages (`সংযোগে সমস্যা`, etc.) and a clear retry action; never expose stack traces or raw database errors.
- Assign each environment variable to its owning application/runtime and document whether it is public, server-only, build-time, or runtime-bound. Do not copy secrets into shared packages or another app's configuration.
- Validate required server environment values at the server entry boundary; keep server-only secrets out of frontend prefixes, client-exposed configuration, shared packages, and build artifacts.
- Public API URL variables (e.g., `NEXT_PUBLIC_API_URL`) must not fall back to `localhost`/`127.0.0.1` in production builds: fail fast when `NODE_ENV === "production"` and the variable is missing. Each app that reads environment variables ships a `.env.example` documenting them (`apps/api/.env.example` + `.dev.vars.example`, and per-app examples for Web/Admin; `docs/backend/ENVIRONMENT_VARIABLES.md` is the reference). Secrets are never placed in `wrangler.jsonc` `vars`.
- Review Cloudflare Worker bindings and environment declarations in `apps/api` against portability and least-privilege rules. Do not assume web framework env conventions apply to API or mobile.

## Prohibited Practices
- Swallowing errors in empty `catch {}` blocks or returning `500` raw error strings to clients.
- Logging PII, OAuth tokens, or credentials to console or error-tracking services.
- Committing `.env`, `.env.local`, or real API tokens.

## Verification & Related Docs
- **Check:** Workspace-appropriate format/lint checks, env-leak scan across built frontend outputs when present, and error-state UI review.
- **Related:** `07-security-privacy.md`, `14-testing-qa.md`, `17-monorepo-boundaries.md`, `18-backend-architecture.md`, `docs/backend/ENVIRONMENT_VARIABLES.md`.
