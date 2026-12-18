# Arogdisha Environment Variables & Secrets Ownership

- **Status:** `LOCKED — Phase 03`
- **Rule:** Never commit `.env`, `.dev.vars`, or real credentials. Only `.dev.vars.example` is tracked in Git.

---

## 1. `apps/api` (Cloudflare Workers Runtime)

| Variable / Binding | Type | Scope | Purpose |
| --- | --- | --- | --- |
| `HYPERDRIVE` | Cloudflare Binding | Production / Staging | Edge connection pooler (`env.HYPERDRIVE.connectionString`) pointing to Neon direct endpoint. |
| `APP_ENV` | Var (`development` / `staging` / `production`) | Runtime | Controls CORS dev origins and Hyperdrive vs local DB selection. |
| `CORS_ALLOWED_ORIGINS` | Var (comma-separated URLs) | Runtime | Explicit browser origin allowlist. |
| `DATABASE_URL` | Secret (`.dev.vars` local only) | Local Dev Runtime | Isolated Neon `dev` branch or local Postgres URL. Never used in production Worker runtime. |

---

## 2. `apps/api` (CLI / Migration Tooling Only)

> `drizzle.config.ts` and `src/db/seed.ts` run in Node.js CLI only. `dotenv` is **never** imported into Worker runtime code (`src/app.ts`, `src/index.ts`, `src/db/client.ts`).

| Variable | Scope | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Local / CI Migration | Target Postgres connection string for `drizzle-kit generate/check/migrate` and dev-only `db:seed`. |
| `NODE_ENV` | Local / CI | `db:seed` aborts immediately if `APP_ENV=production` or `NODE_ENV=production`. |

---

## 3. `apps/web` & `apps/admin` (Frontend)

- Frontends **never** receive `DATABASE_URL`, `HYPERDRIVE`, or auth secrets.
- Only public variables (e.g., `NEXT_PUBLIC_API_URL`) are permitted in later integration phases.

