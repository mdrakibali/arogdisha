# Arogdisha Environment Variables & Secrets Ownership

- **Status:** `LOCKED — Phase 03`
- **Rule:** Never commit `.env`, `.dev.vars`, or real credentials. Only `.dev.vars.example` is tracked in Git.

---

## 1. `apps/api` (Cloudflare Workers Runtime)

| Variable / Binding                          | Type                                           | Scope                | Purpose                                                                                                                                                                   |
| ------------------------------------------- | ---------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `HYPERDRIVE`                                | Cloudflare Binding                             | Production / Staging | Edge connection pooler (`env.HYPERDRIVE.connectionString`) pointing to Neon direct endpoint.                                                                              |
| `APP_ENV`                                   | Var (`development` / `staging` / `production`) | Runtime              | Controls CORS dev origins and Hyperdrive vs local DB selection.                                                                                                           |
| `CORS_ALLOWED_ORIGINS`                      | Var (comma-separated URLs)                     | Runtime              | Explicit browser origin allowlist.                                                                                                                                        |
| `BETTER_AUTH_SECRET`                        | Secret                                         | Runtime              | Signing secret, minimum 32 characters. Required in deployed environments.                                                                                                 |
| `BETTER_AUTH_URL`                           | Secret or var                                  | Runtime              | Explicit API origin. Local default is `http://127.0.0.1:8787`. Staging and production must be `https`.                                                                    |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Secrets                                        | Runtime              | Both required together. Google callback is `<BETTER_AUTH_URL>/api/auth/callback/google`.                                                                                  |
| `WEB_APP_URL` / `ADMIN_APP_URL`             | Vars                                           | Runtime              | Exact Web and Admin origins. Sign-in on these hosts uses their own Google callback and cookie.                                                                                                       |
| `MOBILE_AUTH_CALLBACK_URLS`                 | Var (comma-separated)                          | Runtime              | Optional exact non-HTTP app callbacks, such as `arogdisha://auth/callback`. No query, hash, or credentials.                                                               |
| `MOBILE_AUTH_APP_LINK`                      | Var                                            | Runtime              | Exact HTTPS native return path. Leave unset until the real Android or iOS app association is verified.                                                                    |
| `CACHE`                                     | KV binding                                     | Runtime              | Opt-in public catalog cache. Use isolated namespace IDs per environment.                                                                                                  |
| `LIMIT_*`                                   | Native Rate Limiting bindings                  | Runtime              | See policy names and ceilings in [backend security](SECURITY.md#worker-rate-limiting), including `LIMIT_EMERGENCY`. Configure namespaces separately for each environment. |
| `R2_BUCKET`                                 | Private R2 binding                             | Runtime              | Development currently reuses the existing `arogdisha-media` bucket. Staging and production need separate private buckets. Disable public access.                          |
| `AI` | Workers AI binding | Runtime | Department finder ([ADR-0007](../adr/ADR-0007-ai-doctor-finder.md)). Without it, word rules answer. |
| `IMAGES` | Cloudflare Images binding | Runtime | Cuts the donor out of a card photo ([ADR-0009](../adr/ADR-0009-donor-card-photo-cutout.md)). Without it, the route answers 503 and the card uses the whole photo. |
| `TURNSTILE_SECRET_KEY`                      | Secret                                         | Runtime              | Optional Siteverify secret for cookie-authenticated browser community writes.                                                                                             |
| `TURNSTILE_HOSTNAMES`                       | Var                                            | Runtime              | Comma-separated allowed widget hostnames paired with the Turnstile secret.                                                                                                |
| `DATABASE_URL`                              | Secret (`.dev.vars` local only)                | Local Dev Runtime    | Isolated Neon `dev` branch or local Postgres URL. Never used in production Worker runtime.                                                                                |

---

## 2. `apps/api` (CLI / Migration Tooling Only)

> `drizzle.config.ts` and `src/db/seed.ts` run in Node.js CLI only. `dotenv` is **never** imported into Worker runtime code (`src/app.ts`, `src/index.ts`, `src/db/client.ts`).

| Variable       | Scope                | Purpose                                                                                                                                                                                               |
| -------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATABASE_URL` | Local / CI Migration | Target Postgres connection string for `drizzle-kit generate/check/migrate` and dev-only `db:seed`. Drizzle appends `search_path=public` so roles with an empty default search path can still migrate. |
| `NODE_ENV`     | Local / CI           | `db:seed` aborts immediately if `APP_ENV=production` or `NODE_ENV=production`.                                                                                                                        |
| `SEED_SAMPLE_FIXTURES` | Local tests only | `true` makes `db:seed` insert invented fixtures instead of the sourced directory. Refused on every host except a local database. |

For local Wrangler, export `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE` to an isolated local PostgreSQL connection string. Use the top-level Wrangler environment in local mode with that override. It makes no remote database connection. Keep `DATABASE_URL` for migrations, local seeds and non-Worker tests. Avoid setting two conflicting local connection strings.

**What `db:seed` writes.** The default run adds the reference data and the sourced Thakurgaon directory in `apps/api/src/db/seed-data`. Every row cites a public source. Rows start as `PENDING`, except the eight ticket fees from the official citizen charter. A rerun skips existing slugs, so Admin edits and removals stay as they are.

**Migrating a local database.** `drizzle.config.ts` prefers the direct URL in `.dev.vars` when `DATABASE_URL` is a loopback address. With a Neon URL in `.dev.vars`, `db:migrate` therefore runs on Neon even if you pass a local URL. Clear that value first, or use `apps/api/tests/helpers/postgres.ts`.

**Neon from `wrangler dev`.** Pooled Neon hosts (`*-pooler.*`) reject startup `options`, so `withPublicSearchPath` skips the `search_path` option for them and the role's default `"$user", public` applies; direct and Hyperdrive connections still pin it. Separately, the Workers runtime `pg` socket cannot complete `channel_binding=require` (the Worker returns 500 with Postgres code `08P01`). A Neon string read by the Worker needs `sslmode=require` (TLS and SCRAM stay on) without `channel_binding`. Keep `channel_binding=require` only for Node tooling (`drizzle-kit`, `db:seed`). Point `DATABASE_URL` and the Hyperdrive local string at the same Neon development branch (the one whose migration count matches `apps/api/drizzle`). Never point them at production.

Production browser origins are `https://arogdisha.app` and `https://admin.arogdisha.app`, with API origin `https://api.arogdisha.app`. Use `127.0.0.1` consistently for HTTP development on ports 3000, 3001 and 8787 (Web defaults, `BETTER_AUTH_URL`, trusted origins and the Google redirect URI must share one hostname; the host-only OAuth state cookie otherwise fails with `state_mismatch`). Staging defaults are prospective until DNS and OAuth are confirmed. Workers Observability enables structured console logs and disables raw invocation logs in the checked-in configuration.

### Owner-approved staging and production provisioning

The development cache namespace already exists. Recheck listings before provisioning. After explicit environment approval and a plan check, create only missing resources using the following Wrangler commands from `apps/api`. Use isolated database URLs from a private shell. The shared historical bucket and Hyperdrive IDs must not be copied into both environment blocks.

```bash
npx wrangler kv namespace create AROGDISHA_CACHE_STAGING
npx wrangler kv namespace create AROGDISHA_CACHE_PROD
npx wrangler r2 bucket create arogdisha-media-staging
npx wrangler r2 bucket create arogdisha-media-prod
npx wrangler hyperdrive create arogdisha-staging --connection-string "$AROGDISHA_STAGING_DATABASE_URL" --caching-disabled
npx wrangler hyperdrive create arogdisha-production --connection-string "$AROGDISHA_PRODUCTION_DATABASE_URL" --caching-disabled
```

Set each returned namespace ID under `kv_namespaces` with binding `CACHE`, each Hyperdrive ID under `hyperdrive` with binding `HYPERDRIVE`, and each bucket under `r2_buckets` with binding `R2_BUCKET` in the corresponding environment block. Disable SQL response caching on this shared auth, authorization and directory connection. Keep credentials in Wrangler secrets. On an approved deployed Worker, enter `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and optional `TURNSTILE_SECRET_KEY` using `npx wrangler secret put NAME --env staging` or `--env production`. Set the exact staging `BETTER_AUTH_URL` and matching Web/Admin origins. Follow the [edge security steps](SECURITY.md#cloudflare-dashboard-gates) before enabling traffic.

---

## 3. `apps/web` & `apps/admin` (Frontend)

- Frontends **never** receive `DATABASE_URL`, `HYPERDRIVE`, or auth secrets.
- Only public variables (e.g., `NEXT_PUBLIC_API_URL`) are permitted in later integration phases.
- `npm run deploy` in each app carries its public production values, so nothing has to be typed. It goes live at once, and so does `deploy:preview`.
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (Web only) and the API's `TURNSTILE_SECRET_KEY` belong together: with only the secret set, the contribution, correction and review forms are refused. Admin has no public form and needs neither. Leave both unset locally.
