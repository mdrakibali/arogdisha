---
name: database-migrations
description: Change the Arogdisha Drizzle schema and generate, review, and verify PostgreSQL migrations safely (additive, constrained, tested on an isolated database). Use for any edit to apps/api/src/db or apps/api/drizzle.
---

# Database Schema & Migrations — Arogdisha

## Activation & Required Inputs
- **Activate when:** Adding/altering tables, columns, enums, indexes, constraints, relations, or seed data.
- **Inputs:** `apps/api/src/db/schema/*`, `apps/api/drizzle/` (3 migrations, journal in `drizzle/meta/_journal.json`), `docs/backend/DATABASE_SCHEMA.md`, `ER_DIAGRAM.md`.
- **Authoritative Rules:** `.agents/rules/19-database-migrations.md`, `18-backend-architecture.md`, `13-healthcare-data-moderation.md`.

## Step-by-Step Execution
1. **Check the target is local.** Confirm `DATABASE_URL` points at a local/disposable PostgreSQL. Never run `db:migrate`, `db:seed`, or `drizzle-kit push` on Neon staging/production.
2. **Edit the schema** in the matching `src/db/schema/<area>.schema.ts`; update `enums.ts`/`relations.ts`; keep `schema/index.ts` exporting it. Mirror enum values in `packages/contracts` and change both together.
3. **Design for integrity:** FK + explicit `onDelete`; `CHECK` for ranges/enums; `UNIQUE` for dedupe; indexes only for known queries; `numeric`/nullable for prices (never default `0`); `timestamptz`; soft-delete/archive columns where public rows can disappear; append-only for audit/history tables.
4. **Generate:** `npm run db:generate -w @arogdisha/api`. Open the new `drizzle/NNNN_*.sql`: confirm it is additive, idempotent where possible, and contains no `DROP`/destructive rewrite. If destructive, stop and request an owner-approved plan (backfill + rollback note).
5. **Check:** `npm run db:check -w @arogdisha/api` (validates the migration folder/snapshots only).
6. **Prove on real Postgres:** apply all migrations to an empty isolated database, run the DB-dependent tests, and try inserting rows that must violate each new constraint. If no Postgres is available, mark the check `BLOCKED` and say so; do not claim the migration verified.
7. **Seeds:** put reference data in `seed.ts` and synthetic records in `seed-*fixtures.ts`. Keep fixture markers out of production domain models. Require `APP_ENV=development` or `APP_ENV=test` and an isolated local database before running the seed.
8. **Update** `docs/backend/DATABASE_SCHEMA.md` / `ER_DIAGRAM.md` and the table count if it changes (currently 32 `pgTable` definitions).
9. **Plan rollout:** write the order (migrate -> deploy API) and a rollback/forward-fix note in the PR description; take a backup before touching a shared DB.

## Error, Verification & Deliverables
- **Fallback:** If `db:check` fails after a hand edit, discard the generated artifacts for that migration and regenerate; do not patch snapshots by hand.
- **Verify:** `npm run db:check -w @arogdisha/api`, `npm test -w @arogdisha/api`, `npm run typecheck`, plus the isolated-Postgres evidence from step 6.
- **Deliverables:** Schema diff, generated migration + meta files, constraint test evidence, doc updates, rollout/rollback note.
