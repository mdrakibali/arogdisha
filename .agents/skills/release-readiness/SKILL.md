---
name: release-readiness
description: Assess Arogdisha integration readiness (before wiring Web/Admin to the API) and deployment readiness (Cloudflare Workers, Neon/Hyperdrive, Google OAuth, same-site cookies, CORS, migrations, rollback). Use before starting integration or any deploy.
---

# Release Readiness (Integration + Deployment) — Arogdisha

## Activation & Required Inputs
- **Activate when:** The owner asks whether integration can start, plans an integration PR, or prepares a staging/production deploy.
- **Inputs:** `docs/audits/PRE_INTEGRATION_AUDIT.md` (consolidated audit; open items), `docs/backend/FRONTEND_API_MAPPING.md`, `docs/backend/ENVIRONMENT_VARIABLES.md`, `docs/backend/DEVELOPMENT_PROGRESS.md`, `apps/api/wrangler.jsonc`, `apps/*/cloudflare.config.ts`.
- **Authoritative Rules:** `.agents/rules/06`, `07`, `11`, `14`, `17`, `18`, `19`.
- Never deploy, publish, merge, or run migrations/seeds on shared databases without explicit owner permission.

## A. Integration Readiness Checklist
1. Run and record: `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run db:check -w @arogdisha/api`. No CI exists; local results are the gate.
2. Each Web/Admin data operation is mapped to an API route in `FRONTEND_API_MAPPING.md`, and the route exists in `docs/backend/API_ROUTES.md` and `apps/api/src/routes/v1`.
3. Contract compatibility: UI view-models derive from `@arogdisha/contracts` types through mappers; exact-name duplicate types are removed; mocks keep passing contract schemas.
4. Auth: demo auth (`apps/web/lib/demo-auth.ts`) is scheduled for removal; Admin has a server-verified guard plan (session + role) and a `forbidden` state.
5. Env: `NEXT_PUBLIC_API_URL` has no localhost fallback in production builds; `.env.example` exists per app.
6. States: loading/empty/error/stale handled per `FRONTEND_API_MAPPING.md`; Bengali user-safe errors.
7. Mock removal order is written down (page by page); the mock layer is removed only inside the approved integration phase.
8. Tests exist for validators/actions/mappers in Web/Admin before their integration PRs.
9. Healthcare data: mock/sample records are labelled fictional, no unsourced phone/licence numbers presented as fact.

## B. Deployment Readiness Checklist
1. **Wrangler environments:** `default`, `staging`, `production` each have distinct Hyperdrive ID, R2 bucket, and origins; `APP_ENV` correct; no secrets in `vars`. (As audited, all three share one Hyperdrive ID and bucket: a blocker for production.)
2. **Secrets:** `BETTER_AUTH_SECRET` (>= 32 chars), `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID/SECRET`, optional `TURNSTILE_SECRET_KEY` are set via `wrangler secret put` per environment (`secrets.required` in `wrangler.jsonc`).
3. **Google OAuth:** authorized redirect URI is `<api-origin>/api/auth/callback/google`; consent screen configured; login tested end to end on staging (unverified until then).
4. **Same-site topology:** Web, Admin, API share a registrable domain; the session cookie is `SameSite=Lax`, host-only, `Secure`; confirm in browser devtools that the API session cookie is sent on cross-subdomain `fetch` with `credentials: "include"`.
5. **CORS/trusted origins:** `CORS_ALLOWED_ORIGINS` lists exact staging/production Web and Admin origins only.
6. **Database:** migrations applied to the target in order before the API deploy, backup taken, isolated-Postgres test evidence exists, rollback/forward-fix plan written; sample seed never applied.
7. **Build artifacts:** `npm run build` for web, admin, api (Wrangler `--dry-run`); `vinext check`/preview per app; env-leak scan of built frontend bundles (no API secrets, no DB URLs).
8. **Edge protection:** Cloudflare WAF/rate-limiting rules and Turnstile on abuse-prone writes are configured (not enforced in code today).
9. **Observability & rollback:** logs enabled (`observability`), previous Worker version known, rollback command documented (`wrangler rollback`), smoke test list (`/health`, `/api/v1/ready`, a public list, login, one write).
10. **Docs:** deployment doc in `docs/07-deployment/` and ADR for any topology decision.

## Error, Verification & Deliverables
- **Fallback:** Items that need live Cloudflare/Neon/Google access are reported `BLOCKED`, never `PASS`.
- **Deliverables:** A table `Gate | Evidence (command/file) | Status (PASS/FAIL/SKIPPED/BLOCKED/NOT_APPLICABLE)` and one verdict: `READY_FOR_API_INTEGRATION`, `CONDITIONALLY_READY`, or `NOT_READY` (integration) / `DEPLOY_READY` or `DEPLOY_BLOCKED` (deployment).
