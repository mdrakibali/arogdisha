# Arogdisha Database Architecture & Schema Specification (Locked MVP)

- **Status:** `LOCKED — Phase 03 Implementation`
- **Database Engine:** Neon Serverless PostgreSQL
- **ORM & Migration Tooling:** `drizzle-orm@^0.45.4`, `drizzle-kit@^0.31.11`, `pg@^8.23.1` (`drizzle-orm/node-postgres`)
- **MVP Table Count:** **34 Drizzle tables in code** (32 MVP tables, the Better Auth `jwks` key table and `community_write_limits`; `medicines` and `medicine_prices` deferred to `R1.5`; `complaints` removed since complaint submission is out of web scope).

---

## 1. Changes from Original 31-Table Proposal

| Area                        | Original Proposal                                            | Final Locked Phase 03 Design                                                                                                                                                                                                      |
| --------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Deferred R1.5 Tables**    | Included `medicines` and `medicine_prices` in initial schema | **Deferred to R1.5** — not implemented in Phase 03 MVP schema/migrations.                                                                                                                                                         |
| **Doctor Schedules**        | `days_bn` text string on `doctor_chambers`                   | Normalized into **`doctor_chamber_slots`** (`weekday_enum`, `start_time_dhaka`, `end_time_dhaka`, `CHECK (end > start)`) and **`doctor_chamber_exceptions`** (`exception_date`, `is_closed`, override times).                     |
| **Monetary Columns**        | Mixed `integer` and `numeric(10,2)`                          | Unified **`numeric(12, 2)`** across all price/fee columns with `CHECK (col IS NULL OR col >= 0)`. `NULL` = unavailable; `0.00` = verified free.                                                                                   |
| **Soft Deletion**           | `is_deleted` boolean on many tables                          | **`deleted_at timestamptz` + `deleted_by text`** only on core directory/review tables (`healthcare_facilities`, `ambulance_services`, `doctors`, `reviews`), paired with **partial unique indexes** (`WHERE deleted_at IS NULL`). |
| **Facility-Type Integrity** | Plain `facility_id` FKs                                      | Composite unique `(id, facility_type)` on `healthcare_facilities` + composite FKs + `CHECK` constraints on `hospital_departments`, `hospital_fees`, `blood_bank_services`, and `test_prices`.                                     |
| **Concurrency Control**     | No optimistic locking                                        | `version integer NOT NULL DEFAULT 1` on mutable entities (`healthcare_facilities`, `doctors`, `doctor_chambers`, `test_prices`, `contributions`) + `base_version` on `staged_revisions`.                                          |

---

## 2. Connection Lifecycle & Hyperdrive Caching Rules

### Runtime (`src/db/client.ts` & `src/db/index.ts`)

- **Single Driver:** `pg` (`drizzle-orm/node-postgres`). No `@neondatabase/serverless` or second driver.
- **No Global Pool Reuse:** Each Worker request creates a request-scoped `pg.Client` (or `createDb(env)` returning `{ db, close }`) and closes it cleanly after the request (`await close()`). Never share mutable `pg.Client` instances across Worker requests.
- **Production vs. Development:**
  - `APP_ENV !== 'development'`: Requires `env.HYPERDRIVE?.connectionString`. Throws a configuration error if missing — **never** falls back to `DATABASE_URL` or production credentials.
  - `APP_ENV === 'development'` (or `test`): Uses `env.DATABASE_URL` (from `.dev.vars`) or `env.HYPERDRIVE?.connectionString`. Never logs connection strings.
- **Migrations and fixture seeds:** Run migration tooling in the Node.js CLI. Run `src/db/seed.ts` only against an isolated local PostgreSQL database with `APP_ENV=development` or `APP_ENV=test`. The seed validates the effective PostgreSQL host before connecting. Worker runtime code does not load `dotenv`.

### Hyperdrive Caching Policy

- Hyperdrive's default read-query cache can serve stale reads for up to its configured TTL.
- **Never rely on Hyperdrive-cached reads for:**
  1. Authentication & session verification (`users`, `sessions`, `accounts`)
  2. Authorization checks (`users.role`, `users.status`)
  3. Moderation queues, `contributions`, `staged_revisions`, and restricted `complaints`
  4. Immediate post-update read-after-write verification in admin workflows
- Configure Hyperdrive caching to be disabled (`caching: { disabled: true }`) or bypassed for auth/moderation/write-verification paths in production deployment.

---

## 3. Final MVP Table Inventory (31 MVP Tables + `jwks`)

1. **Identity (4):** `users`, `sessions`, `accounts`, `verifications`
2. **Geography & Provenance (3):** `upazilas`, `locations`, `information_sources`
3. **Facilities & Subtypes (7):** `healthcare_facilities`, `hospital_departments`, `hospital_fees`, `hospital_visitor_steps`, `facility_services`, `blood_bank_services`, `ambulance_services`
4. **Doctors & Normalized Schedules (6):** `specialties`, `doctors`, `doctor_specialties`, `doctor_chambers`, `doctor_chamber_slots`, `doctor_chamber_exceptions`
5. **Diagnostics (3):** `medical_tests`, `test_prices`, `test_price_history`
6. **Community, Moderation, Audit & Assistance (8):** `contributions`, `staged_revisions`, `contribution_votes`, `reviews`, `moderation_decisions`, `audit_events`, `emergency_contacts`, `files`
7. **Community Services (8):** `blood_donors`, `donor_contact_views`, `community_posts`, `post_comments`, `post_helpful_marks`, `community_reports`, `notifications`, `saved_items`

**Deferred to R1.5:** `medicines`, `medicine_prices`.

---

## 4. Privacy, Retention & Audit Privileges

- **Complaints (`complaints`):** Never queried or returned by public routes. Reporter `reporter_user_id` is visible only to the `Admin` role.
- **Audit Events (`audit_events`):** Append-only. Application database role should only be granted `INSERT` and `SELECT` (no `UPDATE` or `DELETE` on `audit_events` or `test_price_history` in production Postgres roles). Metadata must never store passwords, OAuth/session tokens, or private complaint text.
- **Retention:** Soft-deleted directory records retain `deleted_at`/`deleted_by` for auditability and restoration; `sessions` and `verifications` expire via `expires_at`.

## Phase 02 additive migrations

- `0003_funny_micromacro.sql` adds version columns to `ambulance_services` and `emergency_contacts` with a default of 1. Corrections and verification increment these counters. Ambulance Admin edits also increment the counter.
- `0004_mushy_dexter_bennett.sql` enforces one active review per author, target type, and target ID. Existing soft-deleted reviews remain as history and do not consume the active slot.
- Migrations 0005–0006 add child verification status and version fields, doctor provenance, and emergency contact verification and archive fields. The child backfill recognizes verification only when both the source and timestamp were already recorded.
- Migration 0007 adds the per-user PostgreSQL write-budget table. Migration 0008 flags known synthetic doctors, ambulances, and emergency contacts. Migration 0009 adds archive timestamps to the specialty catalog, test catalog, and diagnostic prices without removing prior histories.
- Migration 0010 uses the existing archive and soft-delete fields to keep flagged legacy fixtures out of public reads, then drops the four `is_sample` columns. It preserves the rows, identifiers, foreign keys and history. Unflagged records and existing deletion timestamps are left intact.
- Migration 0011 adds `healthcare_facilities.is_primary` with a partial unique index (one live primary) and a check that only a hospital can be primary. It marks `thakurgaon-250-bed-general-hospital` when that row exists. The change is additive.
- Migration 0012 adds `government_rate_bdt`, `government_rate_source_name` and `government_rate_source_url` to `medical_tests`. The rate is the national fee list for government hospitals issued on 2 March 2010. It is a reference, never a facility price, and it is not stored in `test_prices`. No rate means `null`, never `0`.
- Migration 0013 adds `contribution_votes`, one row per person and proposal, with the proposal version that was voted on. It also indexes `contributions` by target and status. Rules are in [ADR-0005](../adr/ADR-0005-community-confirmed-times.md).
- Migration 0014 adds the eight community tables: `blood_donors`, `donor_contact_views`, `community_posts`, `post_comments`, `post_helpful_marks`, `community_reports`, `notifications` and `saved_items`. The change is additive. Rules are in [ADR-0006](../adr/ADR-0006-community-posts-and-blood-donors.md).
- Migration 0015 adds `blood_donors.show_photo` (`true` by default). `false` keeps the donor's Google photo out of the public list. The change is additive. Apply it before deploying the API that reads the column.
- Migration 0016 adds `community_write_limits.post_day` and `posts_on_day`, which count the posts of a day, and a partial index on unread notifications. The change is additive. Apply it before deploying the API that uses it.
- Migration 0017 drops `role_delegations`, turns every role other than `ADMIN` into `USER`, and shortens the `user_role` enum to those two. It cannot be undone from the data that remains. Deploy the API that no longer reads `role_delegations` before applying it.

Before applying migration 0004 to an existing database, check for duplicate groups over `author_user_id, target_type, target_id` where `deleted_at IS NULL`. Resolve any duplicates through an owner-approved data decision. PostgreSQL refuses the index if duplicates remain. Apply migrations before deploying application code that reads the new version columns. Drizzle connections and `drizzle-kit migrate` now append `search_path=public` to the connection options, so a role with an empty default search path can still apply unqualified migration SQL.

For 0010, review flagged rows and back up the database first. Stop older API workers that still query the columns before applying the migration, then start the compatible API. A rollback that restores the old schema and fixture visibility requires the backup. Prefer a forward fix if writes have resumed. Run fixtures only on disposable development or test databases.
