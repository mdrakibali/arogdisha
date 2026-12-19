# Testing Strategy — Arogdisha Backend

- **Runner:** Vitest (`vitest@^5.1.2`) across `apps/api` and `packages/*`.
- **Liveness & Readiness:** `/health` & `/api/v1/health` tested without DB; `/api/v1/ready` tested with bounded `SELECT 1` failure/success paths.
- **Validation & Security:** Tests cover `validateRuntimeConfig`, `bodyLimitMiddleware`, `resolveSortColumn`, `corsMiddleware` (including `OPTIONS` preflight), `errorHandler` redaction, and `OpenAPI` 3.1.0 spec generation.
- **Verification Gate:** `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, and `npm run db:check --workspace=@arogdisha/api`.


## Directory and diagnostic regressions

`directory-regression.test.ts` and `admin-directory-regression.test.ts` exercise Hono validation, shared schemas, generated PostgreSQL statements, version conflicts, transaction rollback on a simulated audit failure, and delegation decisions. The fixtures replace the PostgreSQL driver connection while preserving Drizzle query construction. PostgreSQL constraints, concurrent transactions across separate connections, and Hyperdrive still require isolated integration verification.

## Isolated PostgreSQL integrity tests

Set `AROGDISHA_TEST_PG_BIN` to the absolute directory containing PostgreSQL's `initdb` and `pg_ctl`, then run `npm test -w @arogdisha/api -- tests/postgres-integrity.test.ts` as a non-root user. The suite creates its own temporary cluster, disables TCP, and connects over a private Unix socket. It applies committed migration files before testing concurrent moderation, rollback, review uniqueness and feedback, scoped verification, and hospital editor writes. The suite skips when the binary directory is unset.
