# Reference Repository Audit — `yourcr-backend`

- **Source Repository:** `git@github.com:mdrakibali/yourcr-backend.git` (cloned read-only to `/tmp/yourcr-backend` outside Arogdisha workspace).
- **Purpose:** Evaluate architectural patterns, Cloudflare Workers integration, and conventions for reuse/adaptation in Arogdisha `apps/api`. Business logic, schemas, secrets, and binding IDs are **not** copied.

---

## 1. Pattern Classification Matrix

| Pattern / Component | Reference Source Path(s) | Classification | Rationale & Arogdisha Adaptation |
| --- | --- | --- | --- |
| **App Initialization & OpenAPI** | `src/index.ts`, `src/middleware/defaultHook.ts` | **Reuse** | `OpenAPIHono<AppContext>({ defaultHook })` with `/openapi.json` and `@scalar/hono-api-reference` at `/reference`. Upgrade `@hono/zod-openapi` from `0.19.x` to `1.x` for Zod v4 compatibility. |
| **Versioned Routing** | `src/routes/index.ts`, `src/routes/v1/index.ts` | **Reuse** | Clean `/api/v1/*` mounting with dedicated `/api/v1/health` database connectivity check. |
| **Functional Layered Modules** | `src/modules/<feature>/*.routes.ts`, `.controller.ts`, `.service.ts`, `.repository.ts`, `.validation.ts`, `.interface.ts` | **Reuse** | Clear separation: routes (OpenAPI + middleware) → controller (thin, `catchAsync`) → service (business rules, `ApiError`) → repository (pure Drizzle `(db, ...)`). |
| **Unified Response & Error Handling** | `src/utils/apiResponse.ts`, `src/utils/apiError.ts`, `src/middleware/errorHandler.middleware.ts`, `src/utils/catchAsync.ts` | **Adapt** | Reuse `ApiError`, `catchAsync`, and Postgres constraint error mapping (`23503`, `23505`). Adapt error envelope to match Arogdisha's bilingual `{ error: { code, messageBn, messageEn, details? } }` contract and remove `as any` casts. |
| **Neon + Hyperdrive + Drizzle** | `src/db/index.ts`, `drizzle.config.ts`, `src/db/schema/index.ts` | **Adapt** | Reuse `getDatabase(env)` pattern switching between `HYPERDRIVE.connectionString` (prod) and `DATABASE_URL` (local). Evaluate `pg >= 8.11.5` (`drizzle-orm/node-postgres`) vs `postgres` per Cloudflare Hyperdrive docs. |
| **Better Auth + Drizzle + Role Guards** | `src/lib/auth.ts`, `src/middleware/auth.middleware.ts` | **Adapt** | Reuse `getAuth(env)`, Drizzle adapter, `cf-connecting-ip`, and `databaseHooks` blocking `ADMIN`/`MODERATOR` self-assignment. Replace email/password + OTP + Resend with **Google OAuth**; remove `@ts-ignore` and `teacher` auto-link logic. |
| **Turnstile Anti-Bot Middleware** | `src/middleware/turnstile.middleware.ts` | **Reuse** | Reuse for public write endpoints (contributions, reviews, complaints) with graceful local-dev bypass when secret is unset. |
| **Cloudflare R2 Storage** | `src/utils/r2.ts`, `.agents/rules.md` | **Adapt** | Reference repo's `.agents/rules.md` mandates presigned URLs, but `institution.controller.ts` buffers `multipart/form-data` in Worker memory. In Arogdisha, enforce **presigned URLs only** (`R2_BUCKET`) for evidence uploads with strict MIME/size limits. |
| **API & DB Testing** | `tests/api.test.ts`, `tests/db.test.ts` | **Reuse** | Vitest + `app.request()` testing OpenAPI generation, Scalar UI, 404 envelopes, validation errors, and RBAC guards. |
| **Agent Rules & Quality Invariants** | `.agents/rules.md` | **Adapt** | Strong functional, zero-`any`, `timestamptz`, and soft-delete rules align well with `.agents/rules/` (`03`, `06`, `07`). Keep Arogdisha's `.agents/rules/` as single source of truth. |
| **CORS Wildcard Fallback** | `src/index.ts` (lines 26–63) | **Avoid** | Returning `'*'` for missing `Origin` alongside `credentials: true` is unsafe for cookie-authenticated browser sessions. Arogdisha must use an explicit allowlist from `CORS_ALLOWED_ORIGINS`. |
| **Route/Middleware Mismatch** | `src/modules/institution/institution.routes.ts` | **Avoid** | `createInstitutionRoute` omitted `authMiddleware` while `institutionController.createInstitution` accessed `c.get('user')`. Always declare auth middleware on the route definition. |
| **Zod v3 Pinning & `any` Casts** | `package.json` (`zod: ^3.24.2`), `apiResponse.ts` (`as any`), `auth.ts` (`@ts-ignore`) | **Avoid** | Arogdisha uses `zod: ^4.1.12` and strict TypeScript with zero `any`. |
| **Hardcoded IDs & Unused Services** | `wrangler.jsonc` (hardcoded IDs, AI, KV, Queues, Crons), `resend`, `@react-email/*`, `firecrawl` | **Avoid / Defer** | Never copy binding IDs or academic-only dependencies. Defer **KV**, **Queues**, and **Cron Triggers** until Arogdisha load/requirements justify them. |

---

## 2. Key Technical Findings from Reference Repo

1. **Zod Version Gap:** `yourcr-backend` runs `zod@^3.24.2` with `@hono/zod-openapi@^0.19.10`. Arogdisha already runs `zod@^4.1.12`. Using `@hono/zod-openapi@^1.0.0` in Arogdisha keeps the entire monorepo on Zod v4.
2. **Database Connection Hygiene:** `yourcr-backend/src/db/index.ts` strips `channel_binding` query parameters and enforces `ssl: 'require'` only for direct `neon.tech` connections (not Hyperdrive). This prevents local/Neon SSL handshake failures.
3. **Better Auth Security Hook:** `yourcr-backend/src/lib/auth.ts` (`databaseHooks.user.create.before` & `update.before`) explicitly strips/downgrades `ADMIN` or `MODERATOR` role attempts—an essential defense-in-depth invariant for Arogdisha.

