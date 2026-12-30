# Security & Testing Strategy — Arogdisha Backend

## 1. Baseline Security Controls (Phase 04)

- **CORS:** Explicit allowlist (`CORS_ALLOWED_ORIGINS` + non-prod localhost). No wildcard `'*'` with `credentials: true`.
- **Headers & Body Limits:** `secureHeaders()`, `bodyLimit` (1 MB JSON cap -> `413`), and Turnstile anti-bot middleware.
- **SQL & Input Safety:** Parameterized Drizzle queries, Zod v4 validation (`defaultHook`), and `resolveSortColumn()` allowlist preventing arbitrary SQL column sorting.
- **Error & Log Redaction:** Stack traces and raw PostgreSQL errors are never exposed in responses; `requestLogger` never logs `Authorization`, `Cookie`, `DATABASE_URL`, or raw request bodies.
- **Rate Limiting:** Native Worker bindings provide edge limits. The PostgreSQL community budget provides atomic enforcement across locations.

## 2. Testing Strategy (Vitest)

- **Unit & Route Tests (`apps/api/tests/`):** `app.request()` testing `/health`, `/api/v1/health`, `/api/v1/ready`, `/openapi.json`, CORS preflight/allowlist, body limits, env validation, sort allowlist, R2 upload validation, and Bangla error envelopes.
- **Contract & Utility Tests:** `@arogdisha/contracts` and `@arogdisha/utils` Vitest suites.
- **Live PostgreSQL Integration Tests:** Require an isolated Neon `dev` branch or local Postgres instance (explicitly reported as `NOT_EXECUTED` when absent).

## Pre-integration controls

### Worker rate limiting

| Binding                 | Requests per 60 seconds | Scope                                                               |
| ----------------------- | ----------------------: | ------------------------------------------------------------------- |
| `LIMIT_DIRECTORY`       |                     240 | Public reads and coarse pre-auth Admin and auth traffic             |
| `LIMIT_SEARCH`          |                      90 | Search reads                                                        |
| `LIMIT_AUTH`            |                      35 | Auth writes including Google initiation, and session protocol reads |
| `LIMIT_REVIEW`          |                      12 | Authenticated review writes                                         |
| `LIMIT_CONTRIBUTION`    |                      20 | Authenticated directory contribution writes                         |
| `LIMIT_CORRECTION`      |                      12 | Additional ceiling on correction submissions and edits              |
| `LIMIT_UPLOAD`          |                       8 | Authorized media uploads                                            |
| `LIMIT_ADMIN_READ`      |                     240 | Authenticated Admin reads                                           |
| `LIMIT_ADMIN_WRITE`     |                      60 | Authenticated Admin writes                                          |
| `LIMIT_MOBILE_START`    |                      20 | Mobile browser initiation and completion                            |
| `LIMIT_MOBILE_EXCHANGE` |                      30 | Native exchange, renewal and revocation                             |
| `LIMIT_CUTOUT`          |                       6 | Cutting the person out of a donor card photo                        |
| `LIMIT_EMERGENCY`       |                     600 | Emergency contacts, hospital contacts and ambulance reads           |

Public reads use the Cloudflare edge client IP, or the authenticated account when one is already present. User-only Admin and community policies reject a missing account instead of falling back to IP. Admin requests first consume an IP-keyed Admin or upload bucket, then a user-keyed Admin bucket after authentication. They no longer share the public directory bucket. Every Better Auth route uses `LIMIT_AUTH`. Mobile authentication applies `LIMIT_MOBILE_START` or `LIMIT_MOBILE_EXCHANGE` before the app-link configuration check, and those routes no longer share the public directory bucket. No client-supplied forwarding chain participates. Missing or failed bindings allow eligible public, search and emergency reads through and return 503 on sensitive operations in staging and production. Rejections return 429 and `Retry-After: 60`. Health probes stay exempt. The PostgreSQL community budget of 30 writes per minute per account remains atomic across locations. Complaints were removed from the product scope and have no submission route. Native Worker counters are approximate and local to a Cloudflare location. [Cloudflare native rate limiting](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/).

### Worker caching

The `CACHE` binding caches credential-free GET responses for stable public reads: upazilas for 3600 seconds, specialties for 600 seconds, doctor and facility directories for 300 seconds, facility profiles and hospital general information for 120–300 seconds, diagnostic catalog pages for 120 seconds, blood-bank directory reads for 120 seconds, and approved rating summaries for 120 seconds. Keys include validated pagination and bounded filters. Free-text search, weekday filters, chambers, prices, fees, emergency contacts, homepage aggregates, cookies, Authorization headers and Admin responses bypass KV.

Keys use `public-cache:v2` plus a per-group generation token. Successful POST, PUT, PATCH and DELETE handlers write a new unique token for each affected group after the handler succeeds. Failed mutations do not invalidate. A unique token avoids the lost-update risk of reading a generation and writing `n + 1`. Tokens are not globally ordered: concurrent invalidations race, last write wins, and Cloudflare KV remains eventually consistent with a one-write-per-second same-key limit. A failed invalidation is logged and retried once; the mutation still succeeds and bounded TTLs remain the recovery window. Cache hits perform two KV reads. Misses perform those two reads, then a generation re-check and one write. Entries larger than 65,536 UTF-8 bytes are not stored. Missing or failed KV falls back to PostgreSQL. Client and edge HTTP caches still receive `no-store` on JSON API responses. Public media uses `Cache-Control: public, max-age=120`, so an unpublished attachment can remain reachable through an HTTP cache for up to 120 seconds. [Cloudflare KV consistency](https://developers.cloudflare.com/kv/concepts/how-kv-works/).

### Authentication, abuse and media

- Cookie authentication keeps host-only HttpOnly SameSite=Lax cookies and checks origin for writes. Production HTTPS adds HSTS. The API reference uses a per-response CSP nonce. Requests reject repeated query keys, excessive page depth, unsupported bodies and ambiguous upload parts.
- Google session creation still follows Better Auth OAuth state handling and rejects unverified Google emails. Accounts begin with the `USER` role. Account linking stays disabled. JWTs and native refresh credentials remain bound to a live, active account session. See [mobile authentication](MOBILE_AUTHENTICATION.md).
- With Turnstile configured, cookie-authenticated browser review and contribution submissions and correction writes require `X-Turnstile-Token`. The bypass applies only after the request is identified as a verified Bearer or JWT credential. An arbitrary `Authorization` header does not skip Turnstile, and an invalid Bearer value fails authentication. Siteverify must return success, the configured hostname, the expected action (`review`, `contribution` or `correction`), and a recent challenge timestamp. Provider errors fail closed. Bearer clients use the Worker ceilings and PostgreSQL budget. Turnstile's provider replay detection is eventually consistent and complements those controls. [Turnstile server validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/).
- R2 should remain private, with public development and custom domain access disabled. Uploads are authorized and throttled, size- and signature-checked, and strip JPEG APP1–APP15/COM, PNG text/EXIF and WebP EXIF/XMP/ICCP chunks before storage. Images must decode to dimensions between 1 and 4096 pixels. PDFs with common active-content markers are rejected. This is not image transcoding or malware scanning. Public photos are retrieved through `GET /api/v1/media/{id}` only when the file is attached to a published doctor, facility or hospital step. Private evidence uses `GET /api/v1/admin/files/{id}` with authorization and `Cache-Control: private, no-store`. Evidence PDFs remain private attachments. To delete, the database first locks the metadata, rejects attached media, and commits the audit and metadata changes before deleting the object. Failed object deletion logs its generated key for private-bucket reconciliation. There is no automatic object sweep. Operators can confirm an orphan with a database lookup by object key before removing it with `npx wrangler r2 object delete bucket-name/object-key`.
- Workers Observability uses application logs with generated request IDs, route templates and durations. Automatic invocation logs are disabled so raw OAuth and mobile callback URLs are excluded. Cache, rate-limit and database connection logs avoid payloads and credentials. Use `npx wrangler tail --env staging --format pretty` and `npx wrangler tail --env production --format pretty` for authorized checks after deployment.

### Cloudflare dashboard gates

1. In **SSL/TLS → Edge Certificates**, verify active certificates for the three application hostnames. Enable **Always Use HTTPS** only after reviewing the zone-wide impact and receiving production approval.
2. In **Security → Security rules**, review the plan's managed WAF and rate-limiting rules. Scope any additional abuse rule to the API hostname and sensitive routes such as sign-in, native exchange, community writes and uploads. Test in staging and review Security Events. Keep emergency reads and Google callbacks out of browser challenge rules. Do not enable paid add-ons implicitly. [Cloudflare WAF dashboard](https://developers.cloudflare.com/waf/custom-rules/create-dashboard/).
3. In **Cache → Cache Rules**, create a bypass rule on the API hostname for paths starting with `/api/`. Review rule order so a broader eligibility rule cannot override it. The Worker KV catalog cache still operates independently. [Cloudflare Cache Rules dashboard](https://developers.cloudflare.com/cache/how-to/cache-rules/create-dashboard/).
4. In **Turnstile**, create a widget for the actual browser hostnames and arrange the action-specific token with the eventual frontend integration. Keep the secret in Wrangler secrets and add the hostname allowlist. No authentication initiation challenge is required while its native rate limit is in place.

Queues, Cron and Durable Objects are deferred. Catalog invalidation tolerates bounded eventual consistency. The existing PostgreSQL database provides atomic community limits and mobile code consumption. Expired mobile verification records are cleaned in bounded batches during new native flows.
