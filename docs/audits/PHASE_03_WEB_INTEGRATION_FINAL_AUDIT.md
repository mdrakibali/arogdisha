# Phase 03 — Web Integration Final Audit

- **Date:** 2026-12-21
- **Scope:** Independent audit and diagnosis. No application source was modified. No commit, push, merge or deploy.
- **Baseline:** `c1deee6`. Audited head: `c6bbabe` (`develop`, clean tree).
- **Method:** Single agent. Local API (`wrangler dev`) and Web (`vite`) were run against the configured Neon development database (read-only requests, plus a read-only `select`). No credentials or session tokens are recorded here.

> **Follow-up:** fixes and remaining items are tracked in [PHASE_03C_WEB_INTEGRATION_COMPLETION.md](./PHASE_03C_WEB_INTEGRATION_COMPLETION.md). Note: `lib/directory-view.ts` and `lib/hospital-view.ts` flagged in §5 and §8 were unused dead code and have been deleted.

## 1. Executive summary

The Web integration is structurally sound: shared API client, services for reads, `"use server"` actions for writes, shared Zod contracts, no mock layer, and no removed SVG assets. Typecheck, lint, tests and the production build pass.

Google login is broken locally for **two independent reasons** (§2), neither of which is the known production subdomain-cookie issue. That production issue is also real and is enforced by a fail-closed guard in Web (§3). Authenticated flows could not be browser-verified, because real Google consent was not available in this session.

Several integration gaps exist where the Web view-model layer discards or hard-codes API data (§5, §10), and one baseline form field (doctor photo) was dropped (§6).

## 2. Google login root cause

### Cause A (P1): local API cannot reach the database from the Worker runtime

Every DB-backed API request returns 500 locally, including `GET /api/v1/doctors` and `POST /api/auth/sign-in/social`. The Worker logs `Database connection failed` with code `08P01`.

- `withPublicSearchPath` in `apps/api/src/db/client.ts` adds `options=-c search_path=public` to the connection string.
- Both Neon strings in `apps/api/.dev.vars` are **`-pooler`** (PgBouncer) endpoints with `channel_binding=require`.
- Neon's pooler rejects startup `options`. Reproduced outside the Worker with plain `pg`: *"unsupported startup parameter in options: search_path. Please use unpooled connection or remove this"*.
- Plain `pg` connects to the same hosts without the option, so credentials and network are fine.
- Using the unpooled host (no `-pooler`, no `channel_binding`) makes the API return 200 for the same requests.

Also found: the two Neon strings point at **different databases**. `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE` (12 migrations applied, no `doctors` table, 6 users) and `DATABASE_URL` (11 migrations, which matches the repo's 11 SQL files, 33 tables). Local code resolves `DATABASE_URL` first. The Hyperdrive one looks like a stale or foreign schema.

The Phase 03 report states verification ran on a disposable loopback PostgreSQL, so the Neon-through-Worker path was never exercised.

### Cause B (P1): hostname mismatch between Web, API and `BETTER_AUTH_URL`

With the database working, I reproduced the OAuth initiation as Web performs it:

| Setting | Value |
| --- | --- |
| Web default `NEXT_PUBLIC_API_URL` (`apps/web/lib/auth-client.ts`) and `NEXT_PUBLIC_WEB_URL` | `http://127.0.0.1:8787`, `http://127.0.0.1:3000` |
| API `BETTER_AUTH_URL` (`apps/api/.dev.vars`) | `http://localhost:8787` |

1. Sign-in POST goes to `127.0.0.1:8787`. The response sets the host-only `better-auth.state` cookie on **127.0.0.1**.
2. Google's `redirect_uri` is built from `BETTER_AUTH_URL`, i.e. `http://localhost:8787/api/auth/callback/google`.
3. The browser returns to **localhost**, which has no state cookie.
4. Verified: the callback returns `302 → /api/auth/error?error=state_mismatch`. Login also ends on an API error URL rather than the Web `/login?oauthError=1` page, because the state check fails before the error callback is known.

Using `localhost` everywhere makes the cookie and redirect URI consistent. The sign-in POST then succeeds (200, Google URL returned).

The docs already say to pick one hostname, but `.dev.vars` and Web defaults disagree out of the box. The Google console must list the callback for the hostname chosen.

### Is it the known production issue?

No. The cookie-topology issue (§3) affects deployed environments. The local failures are Cause A (500) and Cause B (`state_mismatch`).

### Not verified

The Google consent step, the callback token exchange, session creation after consent, the browser cookie jar, the navbar session state, and sign-out and revocation in a browser. These need a real Google consent session. See "What is needed" below.

### Smallest recommended fixes (owner approval required)

1. **Local DB:** document or default local Neon use to the **unpooled** endpoint without `channel_binding=require`, and remove the stale Hyperdrive local string. The code fix is optional: apply `search_path` only when the host is not a `-pooler` endpoint, or set it via `ALTER ROLE ... SET search_path`.
2. **Hostname:** pick one local hostname. Either set `BETTER_AUTH_URL`, `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_WEB_URL` all to `localhost`, or all to `127.0.0.1`, and register that exact callback URI in Google. Align `.dev.vars.example`, `.env.example` and the Web defaults (they disagree today).
3. Optional: add a startup assertion in Web dev that warns when API and Web hostnames differ from `BETTER_AUTH_URL`.

### Verification steps after the fix

1. `curl -X POST <api>/api/auth/sign-in/social` returns 200 with a Google URL whose `redirect_uri` host equals the browser's API host.
2. In a browser, sign in. The callback returns to Web `/account` and a `better-auth.session_token` cookie exists on the API host.
3. Refresh `/account`. The navbar shows the user.
4. Sign out, then confirm `/account` redirects to `/login`.
5. Call `revoke-other-sessions` and confirm the other session gets 401.

### What is needed from the owner

A Google OAuth client with the chosen callback URI registered, a test Google account, and either a manual login in a controlled browser or a persistent browser profile. No credentials should be pasted into chat.

## 3. Authentication and deployment topology

- **P1, blocks staging and production.** `authenticatedClients()` in `apps/web/lib/api-client.ts` requires the Web hostname to equal the API hostname. On `arogdisha.org` and `api.arogdisha.org` it throws `SESSION_TRANSPORT_UNAVAILABLE`. This fails closed and is correct as a safety measure, but every account page and write action is unavailable until a topology is approved.
- The API cookie is host-only (`Domain` unset, `HttpOnly`, `SameSite=Lax`, `Secure` on https). The browser never sends it to the Web host, so Web Server Actions cannot read it.
- Options for the owner: a same-origin gateway that proxies `/api/auth/*` and `/api/v1/*` under the Web host with an authoritative `BETTER_AUTH_URL`, or a deliberately scoped parent-domain cookie. The second weakens isolation and needs an ADR. Neither was implemented here.
- Local transport is sound: one session cookie forwarded, `Authorization` stripped, write origin checked against the configured Web origin.
- Turnstile: Web requires it on reviews and corrections (`turnstile-field.tsx`). Contribution actions do not reference it. Confirm whether the API requires it for contributions.

## 4. Web route integration coverage

Anonymous smoke against the local API (200 unless noted): `/`, `/doctors` (with `q`, `page`, `upazila`), `/clinics`, `/blood-banks`, `/pharmacies`, `/ambulances`, `/emergency`, `/test-prices`, `/hospitals`, `/search?q=a`, `/login`. `/account` returns 307 to `/login?next=/account`. Unknown routes and unknown doctor slugs return 404.

Endpoints observed: `/home`, `/doctors`, `/clinics`, `/blood-banks`, `/pharmacies`, `/ambulances`, `/emergency/contacts`, `/search`, `/specialties`, `/upazilas`, `/tests`, `/tests/:id/prices`.

- `/hospitals`: all `/hospital*` API calls returned 404 in this database (no hospital record). Web returned HTTP 200 for the page. I did not confirm what it renders. A missing primary entity returning 200 may be a soft 404 or a valid empty state; confirm against the design.
- Detail pages with seeded data (chambers, schedules, clinic doctors, fees), the account routes, reviews, contributions and corrections were **not** exercised in a browser. The Neon `DATABASE_URL` database contains one doctor, so list and detail coverage was thin. The Phase 03 report records these as exercised on a seeded local PostgreSQL; I did not repeat that.

## 5. Missing or incomplete functionality

- **P2:** `doctorDirectoryView` (`apps/web/lib/directory-view.ts`) hard-codes `upazilaKey: ""`, `areaCategory: "other-upazila"`, `hasChamberInfo: false`, `hasPublishedSchedule: false`. `clinicDirectoryView` hard-codes `serviceKeys: []`, `hasPublishedPrice: false`. Any badge or filter driven by these is wrong or permanently off. The list API does not supply them, so the UI should drop the badges or the API should add the fields.
- **P2:** no backend support for several baseline filters (already documented in the Phase 03 report): clinic services and information facets, blood-bank type, pharmacy facets, and doctor specialty sorting. The list API accepts only `q`, `upazila`, and per-resource `specialty`, `facilityId`, `day`, `category`, `vehicleType`, `coverageArea`, `sort`, `order`. Confirm that unsupported controls are hidden, not inert.
- **P2:** `/hospitals` empty state (see §4).

## 6. Original design and feature parity (baseline `c1deee6`)

Legitimate refactoring: 22 files were deleted between baseline and head, all of them mocks (`apps/web/mocks/*`), demo auth (`use-demo-auth.ts`, `demo-auth.ts`), and per-form validators that moved to shared contracts. **No SVG, image or illustration was deleted.** All five contribution forms exist, with chamber-list and service-fee-list components, plus correction (target picker, full edit, schedule fields), reviews and account pages.

Genuine regression candidates:

- **P2:** baseline doctor form had a `photoFile` upload and photo-source field ("ডাক্তারের ছবি বা প্রোফাইল লোগো (ঐচ্ছিক)"). No file input exists in the current contribute forms. The API has a media client, so the capability may exist; either restore the field or record a decision to drop it.
- **P3:** baseline pharmacy field names `dgdaLicense` and `weeklyHours` are now `licenseNo` and `openingHours` (contract names). The labels were repurposed, which is acceptable if the Bengali labels still describe the data. I did not compare labels one by one.
- Field-by-field comparison of clinic, blood-bank and correction forms against baseline was not completed, because the current forms are config-driven (`constants/contribution-fields.constant.ts`) rather than literal JSX.

## 7. Shared component compliance

- Raw controls in `apps/web/app` and `components`: only `account/contribution-edit-form.tsx:141` (`<input`) and `shared/entity-image-gallery.tsx:74` (`<button`). Neither inspected in detail. Everything else uses shared `Form*`, `Button` and dialog components. **P3:** verify both are hidden inputs or semantically required.
- Dialogs use `ConfirmActionDialog`. Design tokens and responsive behavior were not audited visually.

## 8. API client, services and actions

- Good: a single transport (`lib/api-client.ts`) wrapping the shared `@arogdisha/api-client`, 8-second timeout, redirects refused, errors normalised, `Authorization` and `Cookie` stripped for public calls, services for GET, four action files for mutations.
- **P3:** `lib/directory-view.ts` and `hospital-view.ts` convert API DTOs into older view-model shapes (`DoctorDirectoryItem`, `ClinicDirectoryItem`, ...). This is the DTO-to-mock-format transformation the owner asked to avoid, and it is the source of the hard-coded values in §5.
- No `as unknown`/`as any` casts found in Web source.

## 9. TypeScript and code quality

Typecheck and lint pass. Files over ~250 lines: `tests/api-client.test.ts` (307, justified in the Phase 03 report) and `constants/pages.constant.ts` (258, **P3**, near the guideline). `React cache()` is not used anywhere in Web, as requested.

## 10. Filtering and pagination

- URL parameters drive filters, and the API receives them (`q`, `page`, `upazila`; pagination links keep `q` and `page`).
- **P2, client-side derivations on a single page of results:** `test-directory-client.tsx` groups the current page by category; `test-price-comparison-client.tsx` hides rows with null price after the page is fetched, so page counts and totals no longer match the metadata when the toggle is on; the blood-bank and ambulance source labels are derived from only the current page's items.
- No full-dataset fetch for client filtering was found.

## 11. Caching

- Only seeded upazila reference data uses native tagged fetch caching (`next: { revalidate: 60, tags }`). All other Web reads use `cache: "no-store"` and rely on the API's KV cache. This is safe for freshness (emergency contacts, schedules, fees) and for privacy, since authenticated requests never receive cache options.
- Mutations call `revalidatePath` plus `refresh()` for account routes only. No `revalidateTag` or `updateTag` is used. Because public pages are no-store, admin changes are visible immediately on the Web side but depend on the backend KV TTL and invalidation.
- **P3:** public list and detail data could use short tagged caching, but that was a deliberate choice and a risk trade-off. Whether ViNext 1.4.9 supports `updateTag` and `revalidateTag` was **not tested** at runtime.

## 12. Loading and skeletons

- 28 route `loading.tsx` files for 38 pages. Pages without one are static content: `/`, `/about`, `/faq`, `/help`, `/how-it-works`, `/privacy`, `/terms`, `/medical-disclaimer`, `/transparency`, `/contribute`. The home page is dynamic (it fetches `/home`), so **P3**: confirm its loading behavior.
- Shared `DirectorySkeleton` with variants is reused. Skeleton-to-layout fidelity, layout shift and responsive sizing were **not** visually compared.
- One `error.tsx` and one `not-found.tsx` at the app root. There are no route-level error boundaries (**P3**).

## 13. Security findings

- No new P0 found. Cookie, CORS and redirect allowlisting are as documented. Cookie writes require an exact trusted origin match. Public calls never forward cookies.
- **P2:** if the API's local DB failure path ever reaches production, the response body is a generic Bengali message (good), but the `08P01` code is logged. No secret exposure observed.
- Contribution actions do not call Turnstile (see §3).

## 14. Actual test results

| Check | Result |
| --- | --- |
| `npm run typecheck -w @arogdisha/web` | Passed |
| `npm run lint -w @arogdisha/web` | Passed |
| `npm run test -w @arogdisha/web` | 9 passed, 4 skipped (the skipped ones need a live Web origin) |
| `npm run test -w @arogdisha/api-client` | 17 passed |
| `npm run build -w @arogdisha/web` | Passed |
| Anonymous smoke over HTTP (§4) | Passed as listed |
| Reproduction of the DB failure and OAuth `state_mismatch` | Reproduced |

Not run: repository-wide lint, typecheck and tests, API tests, admin app, real Google login, authenticated browser flows (profile, reviews, five contribution categories, corrections, revisions, withdrawals, logout, session revocation), mobile and desktop screenshots.

## 15. Prioritized fixes

| # | Sev | Fix | Files |
| --- | --- | --- | --- |
| 1 | P1 | Local DB: unpooled Neon string, drop `channel_binding`, or skip `search_path` option for pooler hosts; remove stale Hyperdrive local string | `apps/api/.dev.vars`, `apps/api/src/db/client.ts`, `docs/backend/ENVIRONMENT_VARIABLES.md` |
| 2 | P1 | One hostname for `BETTER_AUTH_URL`, Web API URL, Web URL and the Google redirect URI | `apps/api/.dev.vars(.example)`, `apps/web/.env.example`, `apps/web/lib/auth-client.ts`, `apps/web/lib/api-client.ts` |
| 3 | P1 (staging/prod) | Approve and implement a same-origin session topology | `apps/web/lib/api-client.ts`, deployment config |
| 4 | P2 | Remove or correctly source hard-coded view fields | `apps/web/lib/directory-view.ts` and consumers |
| 5 | P2 | Fix client-side post-filtering on paged data (published-price toggle, test category grouping, source labels) | `components/tests/*`, `components/blood-banks/*`, `components/ambulances/*` |
| 6 | P2 | Doctor photo field parity decision | `components/contribute/doctor-contribute-form.tsx` |
| 7 | P2 | Browser verification of authenticated flows after fixes 1 and 2 | — |
| 8 | P3 | Raw `<input>` and `<button>` review, `pages.constant.ts` size, route error boundaries, `/hospitals` empty state | listed above |

## 16. Readiness verdicts

| Area | Status |
| --- | --- |
| Local Web integration (anonymous) | **READY** — builds, tests and anonymous routes pass against a working API |
| Local Web integration (authenticated) | **NOT VERIFIED** |
| Google authentication | **NOT READY** — fixes 1 and 2, then a real consent test |
| Admin integration prerequisites | **NOT READY** — shares the session topology decision; Admin was not audited |
| Staging | **NOT READY** — topology (fix 3), Google, Turnstile hostnames |
| Production | **NOT READY** |

## Appendix: caveats

- In one run that passed `--var DATABASE_URL`, the redirect URI came back as `127.0.0.1` even though `.dev.vars` sets `localhost`. It matched `.dev.vars` when I passed `BETTER_AUTH_URL` explicitly. I did not determine why wrangler skipped the file value in that combination. The mismatch finding relies on the runs where `BETTER_AUTH_URL` was set explicitly to the configured value.
- Wrangler's local run used the unpooled override via shell environment and flags only. No file was changed, and both servers were stopped afterwards.
