---
trigger: model_decision
description: Drizzle schema conventions, migration safety, constraints, seeds, and database test requirements for the Arogdisha PostgreSQL (Neon/Hyperdrive) database.
---

# 19 — Database & Migrations (`apps/api/src/db`, `apps/api/drizzle`)

*(Activate when editing `apps/api/src/db/**`, `apps/api/drizzle/**`, `drizzle.config.ts`, or seed scripts. Reference: [docs/backend/DATABASE_SCHEMA.md](../../docs/backend/DATABASE_SCHEMA.md), [ER_DIAGRAM.md](../../docs/backend/ER_DIAGRAM.md).)*

## Purpose
Protect data integrity and shared databases: the Drizzle schema is the single source of truth and every change ships as a reviewed, additive migration.

## Mandatory Requirements
- **Schema is source:** edit `src/db/schema/*.schema.ts` (registered in `schema/index.ts`; enums in `enums.ts`; relations in `relations.ts`), then generate the migration with `npm run db:generate -w @arogdisha/api` (drizzle-kit). Commit the generated SQL and `drizzle/meta/*` snapshot/journal together. Never hand-edit an applied migration or its snapshot; fix forward with a new migration. Run `npm run db:check -w @arogdisha/api` and review the generated SQL before committing.
- **Additive and idempotent first:** prefer `ADD COLUMN`/`CREATE TABLE`/`CREATE INDEX` with safe defaults. Destructive operations (`DROP`, type narrowing, `NOT NULL` without backfill, enum value removal, data rewrites) require an explicit owner-approved plan with a backfill step, a rollback note, and must never run against a shared database (Neon staging/production) without a verified backup. Agents never run `db:migrate` or `db:seed` against any non-local database.
- **Enums match contracts:** Postgres enums in `schema/enums.ts` must equal the Zod enums in `packages/contracts` (roles, statuses, categories). Change both and their tests together.
- **Integrity in the database, not only in Zod:** foreign keys with an explicit `onDelete` policy (`restrict` by default for published entities, `cascade` only for owned child rows, `set null` for optional references); `CHECK` constraints for ranges and enums (ratings 1-5, non-negative prices, time ordering); `UNIQUE` constraints for dedupe (one review per user per target, slugs, delegation scope); indexes for each real query pattern (filters, FK lookups, `status` + sort keys) with no speculative indexes.
- **Semantics:** nullable prices (`null`, never `0`); soft-delete/archive via `deleted_at`/status with every public query filtering it; audit/price-history/verification tables are **append-only** (no update/delete paths in code); timestamps are `timestamptz` UTC.
- **Seeds:** `src/db/seed.ts` and `seed-*fixtures.ts` hold reference data plus synthetic sample data flagged `isSample`. Sample data must be refused outside an allowlist of local/test environments (`APP_ENV` in `development`/`test` only; **allowlist, not a denylist of `production`**) and must never run against a database whose URL is not local. Real healthcare records are never committed.
- **Tests:** tests that mock `pg.Client` or Drizzle do not validate DDL, constraints, or transactions. Migration or schema changes must be exercised against an **isolated real PostgreSQL** database (disposable local container or throwaway Neon branch): apply all migrations from empty, run the DB-dependent tests, and verify constraints reject bad data. Do not claim a migration is verified from `db:check` alone (it validates the migration folder, not the SQL).
- **Connections:** the Worker uses the `HYPERDRIVE` binding via `src/db/client.ts`; `DATABASE_URL` is for local tooling only and must never be set in `vars`.

## Prohibited Practices
- Editing an already-applied migration, deleting `drizzle/meta` files, or squashing history on a shared database.
- Running destructive SQL, `drizzle-kit push`, or seeds against staging/production; pointing multiple environments at one Hyperdrive/database ID.
- Adding a table, column, or enum for the removed Complaints module without an owner decision.
- Storing medical records, prescriptions, NID numbers, or secrets in any column.

## Verification & Related Docs
- **Check:** `npm run db:check -w @arogdisha/api`, `npm test -w @arogdisha/api`, `npm run typecheck`, plus the isolated-Postgres run above when schema changed. Report what was not run (real DB, Neon) as `BLOCKED`/`SKIPPED`.
- **Related:** [rule 18](./18-backend-architecture.md), [rule 13](./13-healthcare-data-moderation.md), `docs/backend/DATABASE_SCHEMA.md`, `.agents/skills/database-migrations/SKILL.md`.
