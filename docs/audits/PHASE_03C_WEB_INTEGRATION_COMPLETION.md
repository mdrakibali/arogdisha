# Phase 03C — Web Integration Fixes (Completion Report)

- **Date:** 2026-12-21. **Branch:** `fix/web-integration-completion` (from `develop` at `c6bbabe`). Nothing committed, pushed or deployed.
- **Status: PARTIAL (updated by Phase 03D, see §8).** Code fixes below are done and pass static checks. Database-backed runtime verification, real Google login, and several larger items are **not** done (see Remaining).

## 1. Root causes and fixes

| Finding | Root cause | Action |
| --- | --- | --- |
| Neon returns 500 (`08P01`) from `wrangler dev` | (a) `withPublicSearchPath` adds a startup `options=-c search_path=public`, which Neon's PgBouncer pooler rejects. (b) Separately, the Workers runtime `pg` socket cannot complete `channel_binding=require`; with only (a) fixed the Worker still returns 08P01. | (a) **Fixed in code:** `isPooledNeonHost` makes `withPublicSearchPath` skip the option for `*-pooler.*.neon.tech` hosts (direct and Hyperdrive connections keep it). Unit-tested. (b) **Not applied.** Removing `channel_binding` from the local env was blocked by the safety classifier, and the owner's instruction was not to remove it blindly. Documented instead (see Required manual steps). |
| Google `state_mismatch` | `BETTER_AUTH_URL=localhost` while Web called `127.0.0.1` | Local `.dev.vars` (git-ignored) `BETTER_AUTH_URL` set to `http://127.0.0.1:8787`; `.dev.vars.example`, `ENVIRONMENT_VARIABLES.md`, `AUTHENTICATION.md` aligned on `127.0.0.1`. Web defaults already used `127.0.0.1`. |
| Two different Neon databases configured | Hyperdrive local string pointed at a database with a different schema (12 migrations, no `doctors`) | Local `.dev.vars` Hyperdrive string now equals `DATABASE_URL` (the branch matching the repo's 11 migrations). Secrets were copied by script, never printed. |
| Published-price toggle filtered the fetched page | Client `.filter` after pagination | **Backend-driven:** new `published=yes` query on `GET /tests/:id/prices` (contract `TestPricesQuerySchema`, API `listTestPricesByTestId`); Web page forwards it and the client-side filter is removed, so pagination metadata reflects the filtered result. |
| Hospital page showed generic 404 | `getHospital()` → `notFound()` | `getHospitalIfPublished()` returns `null` on 404; `/hospitals` and `/hospital-guide` render the new `HospitalUnavailable` empty state (existing Button/design tokens, Bengali copy). |
| Homepage had no `loading.tsx` | Home streams through an inline `Suspense` | Moved `page.tsx` into route group `app/(main)/(home)/` (URL unchanged) and added `loading.tsx` rendering the static hero and categories plus the existing `HomeSkeleton`. |
| Dead legacy view layer | `lib/directory-view.ts`, `lib/hospital-view.ts` had **no consumers** (pages already pass API entities, e.g. the home hospital entity goes straight to `HospitalHighlightSection`). The hard-coded fields flagged in the audit lived only in this dead code. | Deleted both, plus fully unused `types/pharmacy.type.ts` and `types/search.type.ts`. |
| API typecheck failed on `develop` (new finding) | Commit `a5b2b44` left 7 TS errors in `new-contribution.service.ts` and `tests/postgres-integrity.test.ts` (same 7 on a clean stash) | Parsed `upazilaSlug` with `ThakurgaonUpazilaSlugSchema`, typed `services`, typed the test fixtures. API typecheck now 0 errors. |

## 2. Files

- **Modified:** `apps/api/src/db/client.ts`, `apps/api/tests/db-config.test.ts`, `apps/api/src/modules/tests/tests.service.ts`, `apps/api/src/modules/contributions/new-contribution.service.ts`, `apps/api/tests/postgres-integrity.test.ts`, `apps/api/.dev.vars.example`, `packages/contracts/src/validators/directory-query.validator.ts`, Web: `app/(main)/hospitals/page.tsx`, `app/(main)/hospital-guide/page.tsx`, `app/(main)/test-prices/[slug]/page.tsx`, `components/tests/test-price-comparison-client.tsx`, `services/hospital.service.ts`; docs: `ENVIRONMENT_VARIABLES.md`, `AUTHENTICATION.md` (new §5 topology proposal), the Phase 03 final audit.
- **Added:** `apps/web/components/hospitals/hospital-unavailable.tsx`, `apps/web/app/(main)/(home)/loading.tsx`, this report.
- **Moved:** `apps/web/app/(main)/page.tsx` → `app/(main)/(home)/page.tsx`.
- **Deleted:** `lib/directory-view.ts`, `lib/hospital-view.ts`, `types/pharmacy.type.ts`, `types/search.type.ts` (all unused).
- **Local only (git-ignored):** `apps/api/.dev.vars` (`BETTER_AUTH_URL`, Hyperdrive local string).

## 3. API contract change

`GET /api/v1/tests/:id/prices?published=yes` returns only rows with a verified public price. Optional, backward compatible.

## 4. Actual test results

| Check | Result |
| --- | --- |
| API typecheck / lint | Passed (0 errors) |
| Web, contracts, api-client typecheck | Passed |
| Web lint | Passed |
| API tests | 184 passed, 14 skipped (PostgreSQL-integrity tests need an isolated PG) |
| Web tests | 9 passed, 4 skipped (need a live Web origin) |
| API-client tests | Passed (17) |
| Web production build | Passed |
| `git diff --check` | Clean |
| New unit test: pooled-host `search_path` handling | Passed |
| Neon-backed `wrangler dev` requests | **Blocked** (channel binding, see above) |
| Browser tests, Google login, profile, reviews, five contribution categories, corrections, revision/withdrawal, logout, session revocation, mobile/desktop parity | **Not run** |
| New `published=yes` filter, hospital empty state, home loading | Typechecked and built; **not exercised at runtime** |

## 5. Remaining issues and blockers

1. **Neon from the Worker (P1).** Needs a local connection string without `channel_binding` (TLS and SCRAM stay on). Evidence: Worker 200 with it, 08P01 without. I did not apply it. See Required manual steps.
2. **Google login (P1).** Hostname mismatch fixed in config and docs; real consent not performed. Not verified.
3. **Doctor photo upload and photo-source (P2) — not restored.** The API has no citizen upload endpoint (`/admin/files/upload` is admin-only) and the contribution payload has no image field. A correct restoration needs a new authenticated upload route with MIME/size validation, R2 quarantine until moderation, rate limiting, Turnstile, a `photoSource` payload field, and admin review wiring. That is a new backend feature with abuse implications and needs your sign-off on the design.
4. **Baseline directory facets (P2) — not restored.** The baseline sidebar had clinic category/service/published-price filters and sort by area, blood-bank type, and pharmacy facets, all computed client-side on mock data. The current UI exposes only what the API supports (area, search, sort, specialty, day, vehicle type, coverage). Restoring them needs backend filters plus sidebar groups; I did not invent the facet data model.
5. **Remaining client-side derivations (P3):** test directory groups the current page by category (display only; the API already filters and sorts by category); blood-bank/ambulance source captions come from the current page's records.
6. **Unused legacy types (P3):** most of `types/{clinic,doctor,hospital,home,blood-bank,test,...}.type.ts` are now unreferenced by components and could be pruned in a cleanup.
7. **Production session topology (P1 for staging/prod):** proposal in `AUTHENTICATION.md` §5. Guard untouched; no topology change implemented.
8. **Caching:** unchanged (no `React cache()`; only tagged upazila fetch is cached; private requests never get cache options). `revalidateTag`/`updateTag` support in ViNext 1.4.9 not verified.
9. **Route error boundaries:** only the root `error.tsx` exists.

## 6. Required manual configuration and verification

1. **Local database.** In `apps/api/.dev.vars`, make the Neon strings used by the Worker `...?sslmode=require` with no `channel_binding`. Keep `channel_binding=require` for Node tooling (`drizzle-kit`, `db:seed`). Use the same Neon *development* branch for `DATABASE_URL` and the Hyperdrive local string. Never use production.
2. **Google Cloud Console** (OAuth client of type Web): authorized redirect URI `http://127.0.0.1:8787/api/auth/callback/google`; authorized JavaScript origin `http://127.0.0.1:3000`. (Or switch every local origin to `localhost` instead.) Test user added if the app is in Testing.
3. Start `npm run dev -w @arogdisha/api` and `npm run dev -w @arogdisha/web`, open `http://127.0.0.1:3000/login`, and check: sign-in returns to `/account`; the navbar shows the user; sign-out then `/account` redirects to `/login`; `revoke-other-sessions` invalidates a second browser. Do not paste credentials into chat.

## 7. Readiness

| Area | Status |
| --- | --- |
| Local Web (anonymous) | Ready for code review; runtime re-verification blocked on item 1 |
| Local Web (authenticated) | **Not verified** |
| Google authentication | **Not verified**; config corrected, owner action required |
| Admin integration prerequisites | Not ready (topology decision, unverified Admin) |
| Staging / Production | **Not ready** |

Integration is **not** marked complete.

## 8. Phase 03D — local runtime and browser verification (2026-12-21)

### 8.1 Neon root cause (corrects §1 row 1 and §5 item 1)

The earlier "channel binding" diagnosis was **wrong** (the two causes were confounded). Evidence from running the real Worker:

- `wrangler dev` reaches Neon through wrangler's local Hyperdrive proxy (`*.hyperdrive.local`, `sslmode=disable` towards the Worker), so the Worker never sees the Neon host. `withPublicSearchPath` therefore cannot detect the pooler and still sends `options=-c search_path=public`.
- Neon's PgBouncer pooler rejects startup options: `08P01`.
- Switching the Hyperdrive local string to the **direct** host (same endpoint, `-pooler` removed) fixed it with `sslmode=require` **and** `channel_binding=require` unchanged. Stripping `channel_binding` alone (pooled host) did **not** fix it.
- No code change was needed; a client-side channel-binding workaround I tried was reverted. TLS and server verification are untouched. Production topology unchanged.
- Local, git-ignored `.dev.vars`: only the Hyperdrive line's host changed (`-pooler` removed). `.dev.vars.example` comment corrected.
- wrangler does not read `CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE` from `.dev.vars` (`npm run dev` alone fails with "use a local Postgres connection string"); it must be exported in the shell. Launcher used: reads the line from `.dev.vars`, exports it, runs `wrangler dev` (outside the repo, scratchpad).

### 8.2 Results

| Check | Result |
| --- | --- |
| API (`:8787`) and Web (`:3000`) dev servers start | **Passed** |
| Database-backed API reads (upazilas, doctors, clinics, tests, blood-banks, pharmacies, ambulances, specialties, search, home) | **Passed** (HTTP 200 from Neon dev) |
| Pagination meta (`tests?limit=1&page=2`: total 2, totalPages 2) and `limit=0` validation (400) | **Passed** |
| Filter/search params accepted (`specialty`, `search`, `page` beyond range) | **Passed** (only on empty/near-empty data, see below) |
| Protected Web routes anonymous (`/account`, `/account/reviews` → 307 `/login?next=`) | **Passed** |
| Protected API anonymous (`contributions/mine` → 401); `auth/get-session` → `null` | **Passed** |
| Unknown routes (`/nonexistent`, `/test-prices/nonexistent`) → 404 | **Passed** |
| Desktop 1366px and mobile 390px headless-Chrome screenshots: home, login, doctors, hospitals, test-prices | **Passed** visually; no layout break seen |
| Empty state (doctors list, filter-empty), hospital-unavailable empty state, nav/footer/responsive menu | **Passed** against the real backend |
| Home `loading.tsx`, `published=yes` filter | **Skipped**: loading skeleton is too fast to capture headlessly; `published=yes` needs published prices in data |
| Original-design parity vs. baseline | **Partial**: checked only that the existing components render intact; no pixel comparison made |
| Intermittent `GET /specialties` 500 (5 s connect timeout, `UNCLASSIFIED`) once during a 10-request burst | **Failed once, not reproduced** (3 retries 200). Each request opens a new `pg` client; a cold Neon compute likely. Not fixed. |
| Google login/logout, session persistence, profile update | **Blocked**: needs real Google consent in a browser |
| Reviews, five contribution categories, corrections, revision/withdrawal, session revocation | **Blocked** behind login |
| Search/filter/pagination with real records | **Blocked**: the dev DB has 5 upazilas, 2 tests, 5 specialties and **no** published doctors, hospitals, clinics, blood banks, pharmacies or ambulances. Records appear only after contribution + admin approval, which needs login and an admin role. |

Tooling limit: no Playwright/automation driver is installed and the remote browser cannot reach `127.0.0.1`, so only unauthenticated headless screenshots were possible. No code in the repo changed in 03D except the `.dev.vars.example` comment and this report. Nothing was committed, pushed or deployed.

### 8.3 Manual step needed from the owner

Both servers are running (started in this session). Open `http://127.0.0.1:3000/login`, sign in with a Google test account (the redirect URI `http://127.0.0.1:8787/api/auth/callback/google` must be registered), then tell me; I will continue with the authenticated checks. Creating published records also needs an admin role on a development account.

### 8.4 পরিস্থিতি (বাংলায়)

- **সমাধান হয়েছে:** Neon সংযোগ সমস্যা। আসল কারণ ছিল Neon-এর `-pooler` হোস্ট, যা Hyperdrive proxy-এর মধ্য দিয়ে আসা `search_path` startup option প্রত্যাখ্যান করে (`08P01`)। ডেভেলপমেন্ট ব্রাঞ্চের direct হোস্ট ব্যবহার করায় TLS ও `channel_binding=require` অক্ষুণ্ণ রেখেই API কাজ করছে। আগের "channel binding" ব্যাখ্যাটি ভুল ছিল।
- **পাস:** API ও Web সার্ভার চালু; ডাটাবেস-ভিত্তিক পাবলিক API; পেজিনেশন মেটা; লগইন ছাড়া সুরক্ষিত রুট রিডাইরেক্ট; ডেস্কটপ/মোবাইল স্ক্রিনশট ও খালি-অবস্থার UI।
- **ব্লকড:** Google লগইন (আপনার হাতে ব্রাউজারে লগইন দরকার), এবং এর পরের সব যাচাই: লগআউট, সেশন, প্রোফাইল, রিভিউ, পাঁচ ক্যাটাগরির কন্ট্রিবিউশন, সংশোধন, রিভিশন/প্রত্যাহার, সেশন রিভোক।
- **ডেটা সীমাবদ্ধতা:** ডেভ ডাটাবেসে প্রকাশিত ডাক্তার/হাসপাতাল ইত্যাদি নেই, তাই ফিল্টার ও সার্চ বাস্তব রেকর্ডে যাচাই হয়নি; অ্যাডমিন অনুমোদনের জন্য অ্যাডমিন রোল লাগবে।
- **অসম্পূর্ণ:** একবার `/specialties` টাইমআউটে 500 দিয়েছিল, পুনরায় ঘটেনি।
- **প্রস্তুতি:** লোকাল অ্যানোনিমাস Web — প্রায় প্রস্তুত; লোকাল অথেনটিকেটেড — যাচাই হয়নি; Staging/Production — প্রস্তুত নয়। ইন্টিগ্রেশন সম্পূর্ণ বলা যাচ্ছে না।
