# Security & Testing Strategy — Arogdisha Backend

## 1. Baseline Security Controls (Phase 04)
- **CORS:** Explicit allowlist (`CORS_ALLOWED_ORIGINS` + non-prod localhost). No wildcard `'*'` with `credentials: true`.
- **Headers & Body Limits:** `secureHeaders()`, `bodyLimit` (1 MB JSON cap -> `413`), and Turnstile anti-bot middleware.
- **SQL & Input Safety:** Parameterized Drizzle queries, Zod v4 validation (`defaultHook`), and `resolveSortColumn()` allowlist preventing arbitrary SQL column sorting.
- **Error & Log Redaction:** Stack traces and raw PostgreSQL errors are never exposed in responses; `requestLogger` never logs `Authorization`, `Cookie`, `DATABASE_URL`, or raw request bodies.
- **Rate Limiting:** Production distributed rate limiting requires Cloudflare WAF Rate Limiting Rules or KV (not in-memory `Map`).

## 2. Testing Strategy (Vitest)
- **Unit & Route Tests (`apps/api/tests/`):** `app.request()` testing `/health`, `/api/v1/health`, `/api/v1/ready`, `/openapi.json`, CORS preflight/allowlist, body limits, env validation, sort allowlist, R2 upload validation, and Bangla error envelopes.
- **Contract & Utility Tests:** `@arogdisha/contracts` and `@arogdisha/utils` Vitest suites.
- **Live PostgreSQL Integration Tests:** Require an isolated Neon `dev` branch or local Postgres instance (explicitly reported as `NOT_EXECUTED` when absent).

