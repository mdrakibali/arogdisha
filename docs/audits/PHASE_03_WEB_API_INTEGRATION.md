# Phase 03 — Web API integration

**Local implementation** `WEB_LOCAL_READY` for the currently supported Web API surface

**Staging and production** `NOT_READY` pending deployment authentication verification

The integration started from synchronized `develop` at `c1deee6`. The working branch is `feature/web-api-integration`. The initial integration and final refinement were exercised against the isolated local API. Staging and production remain gated on the deployed authentication transport, live Google OAuth, and configured Turnstile verification.

## Architecture

- Reviewed YourCR Frontend `6984e5f`, including the native-fetch client, request helpers, API types, user and exam services and actions, academic notice service, cache tags, and cache revalidation helpers. Arogdisha uses its existing typed clients and Zod schemas behind a Web server adapter. It uses GET services and Server Actions for business writes. OAuth and sign-out use the Better Auth protocol.
- Public DTOs reach their presentation components directly. Services keep the response envelopes where pagination is required. Locale formatting and links are produced inside the components that render them.
- ViNext 1.4.9 uses a native tagged Data Cache fetch for seeded upazila reference data, with a 60-second revalidation interval. Admin-managed, time-sensitive, and private reads use `no-store` in Web. Backend KV remains authoritative for catalog data. After a confirmed Web mutation, the action revalidates the affected account path and requests a router refresh. No Web mutation owns the upazila tag or invalidates the backend KV.
- The local transport forwards exactly one Better Auth HttpOnly session cookie across ports on the same host. Authenticated writes preserve the actual incoming Web origin only when it exactly matches the configured trusted Web origin. Requests omit Authorization. Anonymous API reads omit all authentication. The server strips session tokens from the session-list data before it reaches React.
- The production API subdomain cookie is unavailable to the Web apex. Approve and verify a same-origin gateway or other owner-approved secure session mechanism before enabling deployed protected paths. Routing Web-origin `/api/auth/*` through a gateway would require an authoritative Better Auth origin and matching Google callback registration. Verify the OAuth state round-trip, cookie host and attributes, trusted-origin checks, logout, and separation from Admin sessions on staging. Current split-host configuration reports account service as unavailable. This change introduces no production gateway or cookie-domain change.
- Turnstile uses the public Web site key when configured. Review submission uses action `review`, new contributions use `contribution`, and correction submissions and contribution updates use `correction`. The Web action forwards the challenge in `X-Turnstile-Token`. The API continues to verify the hostname, action and challenge age. A new form challenge is rendered after an action result. [Widget configuration](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/widget-configurations/) and [server validation](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/).

## Module checkpoints

Paths in the Endpoint column are relative to `/api/v1` unless they begin with `/api/auth`. All completed rows use actual API records and remove Web runtime mock dependencies. Public business requests are anonymous. Account and write requests require an active session and backend permissions or ownership as applicable.

| Group | Page or module                          | Endpoint                                                                                       | Service or action                                                       | Freshness and authentication                                      | Status and evidence                                                                                                                                                                                                                                                   |
| ----- | --------------------------------------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A     | Home                                    | `/home`, `/hospital`, bounded `/doctors`, `/clinics`, `/blood-banks`, `/tests` and test prices | `home.service.ts`                                                       | Anonymous, API cache where eligible, fresh price comparisons      | Local HTML rendered seeded API records.                                                                                                                                                                                                                               |
| A     | Search and lookups                      | `/search`, `/upazilas`, `/specialties`                                                         | `search.service.ts`, `directory-lookups.service.ts`                     | Fresh search, API KV for lookups                                  | Browser followed an API slug. The runtime suite also verifies an empty search.                                                                                                                                                                                        |
| A     | Hospital and visitor guide              | `/hospital`, departments, services, fees, contacts, doctors                                    | `hospital.service.ts`                                                   | API KV for eligible catalog reads, fresh fees and contacts        | Both pages returned 200, using API departments, guide steps, fees, contacts and paginated doctors.                                                                                                                                                                    |
| B     | Doctors and chambers                    | `/doctors`, `/doctors/:slug`, `/doctors/:id/chambers`                                          | `doctor.service.ts`                                                     | API KV for eligible directory queries, fresh detail and schedules | Local details and filters passed. A missing slug returned HTTP 404 with route loading enabled.                                                                                                                                                                        |
| B     | Clinics                                 | `/clinics`, `/clinics/:slug`, doctors, chambers, services and tests                            | `clinic.service.ts`                                                     | API policy, fresh clinic tests and chambers                       | Seeded details and actual clinic price rows rendered.                                                                                                                                                                                                                 |
| B     | Blood banks                             | `/blood-banks`, `/blood-banks/:slug`, services and fees                                        | `blood-bank.service.ts`                                                 | API policy, fresh fees                                            | Seeded detail rendered transfusion service information and fees.                                                                                                                                                                                                      |
| B     | Pharmacies                              | `/pharmacies`, `/pharmacies/:slug`, services                                                   | `pharmacy.service.ts`                                                   | API policy                                                        | Seeded list and detail rendered. Medicine catalog is outside the current scope.                                                                                                                                                                                       |
| B     | Ambulances                              | `/ambulances`, `/ambulances/:slug`, fares                                                      | `ambulance.service.ts`                                                  | Fresh                                                             | Seeded contact, coverage and fare rendered.                                                                                                                                                                                                                           |
| B     | Tests and price comparison              | `/tests`, `/tests/:slug`, `/tests/:id/prices`                                                  | `test-price.service.ts`                                                 | API KV for eligible catalog reads, fresh comparisons              | CBC rendered actual facility price data.                                                                                                                                                                                                                              |
| B     | Emergency                               | `/emergency/contacts`                                                                          | `emergency.service.ts`                                                  | Fresh                                                             | Local emergency contacts included API source and freshness indicators.                                                                                                                                                                                                |
| C     | Google login and navbar                 | `/api/auth/sign-in/social`, `/api/auth/sign-out`, `/me`                                        | `auth-client.ts`, `account.service.ts`                                  | Private, fresh                                                    | Local Better Auth fixture sessions rendered current identity. Browser sign-out revoked the current session. Live Google consent remains unverified.                                                                                                                   |
| C     | Profile and settings                    | `GET/PATCH /me`, `/api/auth/list-sessions`, `/api/auth/revoke-other-sessions`                  | `account.service.ts`, `account.action.ts`                               | Private, fresh                                                    | Browser tested invalid and valid profile updates. Settings listed sessions through a no-store response. Account deletion is shown as unavailable. Chromium verified that revoking other sessions invalidates a secondary cookie while preserving the current session. |
| C     | My reviews and contributions            | `/me/reviews`, `/me/contributions`, `/contributions/:id`                                       | `review.service.ts`, `contribution.service.ts`                          | Private, fresh                                                    | Browser verified real activity after submissions. Another account's contribution returned API 403 and a Web access notice.                                                                                                                                            |
| D     | Public reviews and ratings              | `/reviews`, `/reviews/summary`                                                                 | `review.service.ts`                                                     | Anonymous, API KV for the rating summary                          | Detail pages render approved-only results and aggregate ratings. Filters and pages are navigable in the URL.                                                                                                                                                          |
| D     | Review submissions, edits and deletion  | `POST /reviews`, `PATCH/DELETE /reviews/:id`                                                   | `review.action.ts`                                                      | Private, fresh, Turnstile for creation when configured            | Browser submitted, edited, and deleted a review.                                                                                                                                                                                                                      |
| D     | New staged contributions                | `POST /contributions`                                                                          | `contribute.action.ts`                                                  | Private, fresh, Turnstile when configured                         | Browser verified all five contribution categories against the local Worker.                                                                                                                                                                                           |
| D     | Corrections, revision and withdrawal    | `POST /contributions`, `PATCH /contributions/:id`, `POST /contributions/:id/withdraw`          | `correction.service.ts`, `correction.action.ts`, `contribute.action.ts` | Private, fresh, Turnstile where required                          | Browser submitted a correction resolved from a published slug, revised a contribution, and withdrew it. Chamber schedule corrections use structured weekday and time slots. Conflict confirmation uses the version displayed to the contributor.                      |
| D     | Approved media and contributor evidence | `/media/:id`, textual `sourceNote` on contributions                                            | Web API adapter and contribution actions                                | Public media per backend policy, evidence private                 | A local Admin API upload and attach made a published doctor photo visible on Web. Contributor file upload has no approved endpoint.                                                                                                                                   |

Informational, policy, help and editorial guide content stays local. Directory filters now present the filters supported by the API. Bengali typography, tokens, existing cards, and illustration assets are retained. Contribution forms display fields the staged payload can accept. New nested service, price or chamber records are unavailable through the new-entity forms. Existing published nested records expose supported correction fields. Individual session revocation by device has no Web control in this change.

## Compatibility findings

1. The frozen test-price mapper returns `currency: "BDT"`. The strict shared response schema omitted that field and rejected genuine price responses. The schema and contract fixture now match the existing wire response.
2. Workerd rejected `redirect: "error"` without a compatibility flag. The Web adapter uses manual redirect handling and rejects any redirect before issuing another request. The API's Turnstile fetch uses the same safe mode and rejects all non-2xx responses. The existing challenge validation rules remain in effect.
3. A bodyless Workers subrequest surfaced as a request body without a media type at the API. Review deletion and contribution withdrawal now send an empty JSON object through the shared client. Browser retry verified both paths against the local API.

## Security and cache evidence

- Migrated and seeded disposable loopback PostgreSQL 17.7 with the repository workflow. Wrangler's local `/health` and `/api/v1/ready` returned 200. No production credentials or database were used.
- Active, expired, revoked, and suspended sessions used Better Auth session records in the isolated database. The API returned 401 for expiry and revocation, and 403 for suspension and an untrusted cookie-write origin. Web redirected expired sessions to login and displayed access notices for suspension and ownership failures. The account settings response sent `Cache-Control: no-store, must-revalidate`.
- An Admin API specialty patch returned 200. The next Web read showed the updated value. The refinement preserved this behavior. An immediate second search request caused no upstream upazila read.
- Chromium exercised anonymous browsing and private workflows independently. A local test-only relay delayed API responses and made skeletons visible in Chromium at 390px, 768px and 1440px. The desktop smoke also confirmed that the skeleton animation was disabled with reduced motion. The final protected workflow smoke used isolated test identities and verified the Web actions after targeted revalidation was added, including other-session revocation.
- Deployment checks still require real OAuth credentials and consent, real Turnstile challenge and hostname verification, and the approved Web session topology. Cross-region KV propagation was outside the local verification.

## Initial integration and final refinement verification

| Command                                                                                                                                  | Outcome                                                                                                                                  |
| ---------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run format:check`                                                                                                                   | Passed.                                                                                                                                  |
| `npm run lint -- --force --concurrency=2`                                                                                                | Passed after correcting the initial Web lint findings.                                                                                   |
| `npm run typecheck -- --force --concurrency=2`                                                                                           | Passed.                                                                                                                                  |
| `AROGDISHA_WEB_TEST_ORIGIN=http://127.0.0.1:3013 npm run test -- --force --concurrency=2`                                                | Passed. Web 12, API 183, API client 17, contracts 11, UI 5, utils 3, mock API 1. The standard run skipped the isolated PostgreSQL tests. |
| `AROGDISHA_TEST_PG_BIN=<isolated-bin> LD_LIBRARY_PATH=<isolated-lib> npm run test -w @arogdisha/api -- tests/postgres-integrity.test.ts` | All 13 PostgreSQL tests passed separately.                                                                                               |
| `NEXT_PUBLIC_API_URL=http://127.0.0.1:8787 NEXT_PUBLIC_WEB_URL=http://127.0.0.1:3013 npm run build -- --force --concurrency=2`           | Web and Admin production builds and API Wrangler dry-run passed.                                                                         |
| `git diff --check`                                                                                                                       | Passed.                                                                                                                                  |

The Web API test file keeps its transport, request-context, and action cases together so they can share the same fixture setup. It exceeds the authored-source line guideline.

## Web visual restoration against `c1deee6`

The restoration keeps the original directory search bars, filter sidebar layout, directory cards, source sections, account status tabs, and responsive test catalog and price comparison structure. The blood-bank illustration and existing token styles remain in use. Clinic cards reserve the original media area and show a neutral icon when the API has no published photo. Source sections display the records' API provenance.

The directory routes continue to fetch via GET services. Search, geography, supported specialty/day and transport filters, sort, and pagination use the route URL and API metadata. Contribution and correction forms use the canonical fields and existing server mutation path. Full corrections stage changed fields in one request under the shared correction schema. Account withdrawal and review removal use the shared confirmation dialog. Review stars use the shared RadioGroup. The route loading skeletons follow the restored search and sidebar layout. The approval references included the [homepage tablet frame](https://www.figma.com/design/ewARX3sibODOaRUj6nbbR4/Arogdish?node-id=52-158) and the [clinic directory tablet frame](https://www.figma.com/design/ewARX3sibODOaRUj6nbbR4/Arogdish?node-id=52-221). The shipping layout follows the baseline implementation where it differs from the tablet wireframes.

The frozen public endpoints do not expose all of the baseline prototype controls. Clinic service and information facets, blood-bank type, pharmacy information facets, and doctor specialty sorting have no matching directory query inputs. The published-price toggle filters the currently returned API rows and retains API pagination. The staged contribution schema supports top-level fields. Nested chambers, service and fee rows, and uploads from new-contribution forms require a supported backend workflow. Original demo records and demo authentication were excluded from runtime.

| Verification                                                                                                          | Result                                                                                                                                                                                                                                                     |
| --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chromium at 390, 768, and 1440 px                                                                                     | Compared public and signed-out routes with a running `c1deee6` checkout. The 57 route/viewport captures and 39 additional captures of protected pages and fixture detail routes showed zero page-level horizontal overflow and zero render-error overlays. |
| Chromium with an isolated Better Auth session                                                                         | Verified custom Select search and sorting, account status tabs, creation with a selected specialty, full correction staging, review submission with the selected rating, and Escape dismissal of the review confirmation dialog.                           |
| Delayed local search in Chromium                                                                                      | Shared Skeleton rendered at all three widths and transitioned to API results. The skeleton stayed static with reduced motion enabled.                                                                                                                      |
| `npm run lint -w @arogdisha/web` and `npm run typecheck -w @arogdisha/web`                                            | Passed.                                                                                                                                                                                                                                                    |
| `AROGDISHA_WEB_TEST_ORIGIN=http://127.0.0.1:3013 npm run test -w @arogdisha/web`                                      | 13 passed, including a focused regression for the restored clinic directory and real API result links.                                                                                                                                                     |
| `NEXT_PUBLIC_API_URL=http://127.0.0.1:8787 NEXT_PUBLIC_WEB_URL=http://127.0.0.1:3013 npm run build -w @arogdisha/web` | Passed.                                                                                                                                                                                                                                                    |
| `git diff --check`                                                                                                    | Passed.                                                                                                                                                                                                                                                    |

Restored files include `doctor-directory-client.tsx`, `doctor-contribute-form.tsx`, `facility-base-fields.tsx`, and `correction-full-edit-form.tsx`. The additions are `account-status-tabs.tsx` and `use-directory-filters.ts`. Existing Web routes, components, the correction action and the runtime integration test were updated in place. This restoration made no additional deletions. The file inventories below record the earlier integration checkpoint.

## Final refinement

### Shared DTOs and component preservation

- Home passes `HospitalDetail`, `DoctorSummary[]`, clinic and blood-bank list DTOs, `TestPriceComparisonRow[]`, and `EmergencyContactItem[]` directly. The price preview displays every row returned in its bounded request, with the corresponding facility and amount.
- Directory cards, profile headers, clinic contacts and tests, doctor chambers, hospital identity, departments, services, fees, contacts, and guide steps consume their API DTOs. Restored clinic doctor, review and source sections, doctor review and directory results, the contribution activity list and success card, and the test catalog and comparison surfaces. Directory result wrappers render API records and keep backend pagination.
- Remaining mock-only view-model definitions and adapter files are unused by active routes. They are candidates for owner-approved deletion. The earlier removals for demo state, duplicated prototype forms and unsupported nested-record creation remain documented below. This refinement made no additional deletions.

### URL filters

| Scope                               | Backend-driven inputs                                                                                                                                       |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Doctors                             | Name/search, upazila, specialty, weekday, optional published facility UUID, sort, order and page                                                            |
| Clinics, blood banks and pharmacies | Name/search, upazila and page                                                                                                                               |
| Ambulances                          | Name/search, upazila, vehicle type, coverage, sort, order and page                                                                                          |
| Test catalog and prices             | Catalog query, upazila, category, sort, order and page. Price comparison also accepts a validated facility UUID.                                            |
| Search and community                | Search query, entity type and upazila. Review rating, sort, status and page as the relevant endpoint supports. Contributions use category, status and page. |

The shared clinic, blood-bank and pharmacy list contract has no service, licensing, published-price, opening-hours, or verification filter. The UI keeps those filters absent and uses API details for display. A contract and API expansion would require approval. Search renders the backend's bounded results. It has no public pagination metadata.

### Cache and HTTP behavior

- Compared YourCR's native fetch, action revalidation, route loading conventions, and shared skeleton primitive at `6984e5f`. Inspected the installed ViNext 1.4.9 fetch-cache and action shims. Positive `next.revalidate` opts into the native cache and `next.tags` associates the fetch entry with the geography tag. No application cache store, shared Cloudflare adapter, or infrastructure change was introduced. The 60 seconds is a revalidation interval. It is not a hard content expiry guarantee.
- Specialty changes remain immediately visible from Web after the backend invalidates their KV generation, because those reads stay uncached by Web. The same policy applies to published clinical records, reviews, fees, schedules, and emergency information. Actions use native `revalidatePath` for the affected account route and `refresh()` for the current route. The account data itself remains private and uncached.
- ViNext can flush a segment fallback before the page resolves. A native proxy supplies the router-owned request path to the Main layout. Its entry check preserves document HTTP 404 for missing public details and owned contribution detail lookups, and HTTP 307 for signed-out accounts. Flight transitions retain the managed loading boundaries. The trade-off is an additional detail lookup on applicable document requests. Account pages still enforce authentication and ownership during render and in their actions.
- References consulted for the installed behavior and framework semantics. [ViNext caching](https://github.com/cloudflare/vinext/blob/main/docs/caching.mdx), [Next.js caching](https://nextjs.org/docs/app/getting-started/caching), [fetch](https://nextjs.org/docs/app/api-reference/functions/fetch), [revalidateTag](https://nextjs.org/docs/app/api-reference/functions/revalidateTag), [updateTag](https://nextjs.org/docs/app/api-reference/functions/updateTag), [revalidatePath](https://nextjs.org/docs/app/api-reference/functions/revalidatePath), [loading convention](https://nextjs.org/docs/app/api-reference/file-conventions/loading).

### Loading coverage

| Route segments                                                            | Boundary and layout                                                                                                                               |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home                                                                      | Section-level Suspense keeps the hero, categories and editorial content available. A shared-segment loading file would also affect static routes. |
| Hospitals and hospital guide                                              | Native segment files show the hero, navigation or guide blocks, and information cards.                                                            |
| Doctors, clinics, blood banks, pharmacies, ambulances                     | Each index has a native filter and results skeleton. Each dynamic detail segment has a profile or contact skeleton that fits its own layout.      |
| Test catalog and price comparison                                         | Separate native catalog cards and comparison table skeletons.                                                                                     |
| Emergency and search                                                      | Separate native contact cards and search controls, category tabs and result rows.                                                                 |
| Login                                                                     | Native responsive illustration and form skeleton.                                                                                                 |
| Account profile, settings, reviews, contributions and contribution detail | Native sidebar and content skeletons, with activity rows where appropriate.                                                                       |
| Doctor, clinic, blood-bank, pharmacy and ambulance forms, and corrections | Native form and secondary information-column skeletons.                                                                                           |

The shared UI Skeleton primitive is reused, and loading surfaces honor reduced motion and expose a labelled status. Chromium observed actual fallback-to-content transitions for search, doctor details and the hospital. All three were checked for horizontal overflow. Static information pages keep their existing presentation.

## File inventory

<details>
<summary>Created (86)</summary>

- `apps/web/app/(main)/account/contributions/[id]/loading.tsx`
- `apps/web/app/(main)/account/contributions/[id]/page.tsx`
- `apps/web/app/(main)/account/contributions/loading.tsx`
- `apps/web/app/(main)/account/loading.tsx`
- `apps/web/app/(main)/account/reviews/loading.tsx`
- `apps/web/app/(main)/account/settings/loading.tsx`
- `apps/web/app/(main)/ambulances/[slug]/loading.tsx`
- `apps/web/app/(main)/ambulances/loading.tsx`
- `apps/web/app/(main)/blood-banks/[slug]/loading.tsx`
- `apps/web/app/(main)/blood-banks/loading.tsx`
- `apps/web/app/(main)/clinics/[slug]/loading.tsx`
- `apps/web/app/(main)/clinics/loading.tsx`
- `apps/web/app/(main)/contribute/ambulance/loading.tsx`
- `apps/web/app/(main)/contribute/blood-bank/loading.tsx`
- `apps/web/app/(main)/contribute/clinic/loading.tsx`
- `apps/web/app/(main)/contribute/doctor/loading.tsx`
- `apps/web/app/(main)/contribute/pharmacy/loading.tsx`
- `apps/web/app/(main)/corrections/loading.tsx`
- `apps/web/app/(main)/doctors/[slug]/loading.tsx`
- `apps/web/app/(main)/doctors/loading.tsx`
- `apps/web/app/(main)/emergency/loading.tsx`
- `apps/web/app/(main)/hospital-guide/loading.tsx`
- `apps/web/app/(main)/hospitals/loading.tsx`
- `apps/web/app/(main)/login/loading.tsx`
- `apps/web/app/(main)/pharmacies/[slug]/loading.tsx`
- `apps/web/app/(main)/pharmacies/loading.tsx`
- `apps/web/app/(main)/search/loading.tsx`
- `apps/web/app/(main)/test-prices/[slug]/loading.tsx`
- `apps/web/app/(main)/test-prices/loading.tsx`
- `apps/web/components/account/account-access-notice.tsx`
- `apps/web/components/account/contribution-edit-form.tsx`
- `apps/web/components/contribute/directory-contribute-form.tsx`
- `apps/web/components/corrections/schedule-fields.tsx`
- `apps/web/components/emergency/emergency-contacts-section.tsx`
- `apps/web/components/hospitals/hospital-directory-sections.tsx`
- `apps/web/components/loading/account-skeleton.tsx`
- `apps/web/components/loading/detail-skeleton.tsx`
- `apps/web/components/loading/directory-skeleton.tsx`
- `apps/web/components/loading/home-skeleton.tsx`
- `apps/web/components/shared/directory-filter-form.tsx`
- `apps/web/components/shared/directory-page-results.tsx`
- `apps/web/components/shared/directory-pagination.tsx`
- `apps/web/components/shared/entity-reviews.tsx`
- `apps/web/components/shared/review-form-toggle.tsx`
- `apps/web/components/shared/turnstile-field.tsx`
- `apps/web/constants/account.constant.ts`
- `apps/web/constants/cache-tags.ts`
- `apps/web/constants/contribute.constant.ts`
- `apps/web/constants/contribution-fields.constant.ts`
- `apps/web/constants/help.constant.ts`
- `apps/web/constants/home.constant.ts`
- `apps/web/constants/hospital-guide.constant.ts`
- `apps/web/constants/hospital.constant.ts`
- `apps/web/constants/search.constant.ts`
- `apps/web/lib/action-errors.ts`
- `apps/web/lib/api-client.ts`
- `apps/web/lib/api-configuration.ts`
- `apps/web/lib/cache-revalidate.ts`
- `apps/web/lib/contribution-input.ts`
- `apps/web/lib/directory-view.ts`
- `apps/web/lib/hospital-view.ts`
- `apps/web/lib/public-display.ts`
- `apps/web/lib/route-query.ts`
- `apps/web/lib/search-result-href.ts`
- `apps/web/proxy.ts`
- `apps/web/services/account.service.ts`
- `apps/web/services/ambulance.service.ts`
- `apps/web/services/blood-bank.service.ts`
- `apps/web/services/clinic.service.ts`
- `apps/web/services/contribution.service.ts`
- `apps/web/services/correction.service.ts`
- `apps/web/services/directory-lookups.service.ts`
- `apps/web/services/doctor.service.ts`
- `apps/web/services/emergency.service.ts`
- `apps/web/services/home.service.ts`
- `apps/web/services/hospital.service.ts`
- `apps/web/services/page-entry.service.ts`
- `apps/web/services/pharmacy.service.ts`
- `apps/web/services/review.service.ts`
- `apps/web/services/search.service.ts`
- `apps/web/services/test-price.service.ts`
- `apps/web/tests/api-client.test.ts`
- `apps/web/tests/local-runtime.test.ts`
- `apps/web/turbo.json`
- `apps/web/vitest.config.ts`
- `docs/audits/PHASE_03_WEB_API_INTEGRATION.md`

</details>

<details>
<summary>Modified (114)</summary>

- `DEVELOPMENT_PROGRESS.md`
- `apps/api/src/middleware/turnstile.middleware.ts`
- `apps/web/.env.example`
- `apps/web/actions/account.action.ts`
- `apps/web/actions/contribute.action.ts`
- `apps/web/actions/correction.action.ts`
- `apps/web/actions/review.action.ts`
- `apps/web/app/(main)/account/contributions/page.tsx`
- `apps/web/app/(main)/account/page.tsx`
- `apps/web/app/(main)/account/reviews/page.tsx`
- `apps/web/app/(main)/account/settings/page.tsx`
- `apps/web/app/(main)/ambulances/[slug]/page.tsx`
- `apps/web/app/(main)/ambulances/page.tsx`
- `apps/web/app/(main)/blood-banks/[slug]/page.tsx`
- `apps/web/app/(main)/blood-banks/page.tsx`
- `apps/web/app/(main)/clinics/[slug]/page.tsx`
- `apps/web/app/(main)/clinics/page.tsx`
- `apps/web/app/(main)/contribute/ambulance/page.tsx`
- `apps/web/app/(main)/contribute/blood-bank/page.tsx`
- `apps/web/app/(main)/contribute/clinic/page.tsx`
- `apps/web/app/(main)/contribute/doctor/page.tsx`
- `apps/web/app/(main)/contribute/page.tsx`
- `apps/web/app/(main)/contribute/pharmacy/page.tsx`
- `apps/web/app/(main)/corrections/page.tsx`
- `apps/web/app/(main)/doctors/[slug]/page.tsx`
- `apps/web/app/(main)/doctors/page.tsx`
- `apps/web/app/(main)/emergency/page.tsx`
- `apps/web/app/(main)/help/page.tsx`
- `apps/web/app/(main)/hospital-guide/page.tsx`
- `apps/web/app/(main)/hospitals/page.tsx`
- `apps/web/app/(main)/layout.tsx`
- `apps/web/app/(main)/login/page.tsx`
- `apps/web/app/(main)/page.tsx`
- `apps/web/app/(main)/pharmacies/[slug]/page.tsx`
- `apps/web/app/(main)/pharmacies/page.tsx`
- `apps/web/app/(main)/search/page.tsx`
- `apps/web/app/(main)/test-prices/[slug]/page.tsx`
- `apps/web/app/(main)/test-prices/page.tsx`
- `apps/web/app/error.tsx`
- `apps/web/app/not-found.tsx`
- `apps/web/components/account/account-contributions-client.tsx`
- `apps/web/components/account/account-profile-client.tsx`
- `apps/web/components/account/account-reviews-client.tsx`
- `apps/web/components/account/account-settings-client.tsx`
- `apps/web/components/account/account-shell.tsx`
- `apps/web/components/ambulances/ambulance-directory-card.tsx`
- `apps/web/components/ambulances/ambulance-directory-client.tsx`
- `apps/web/components/ambulances/detail/ambulance-info-panel.tsx`
- `apps/web/components/auth/login-card-client.tsx`
- `apps/web/components/blood-banks/blood-bank-directory-card.tsx`
- `apps/web/components/blood-banks/blood-bank-directory-client.tsx`
- `apps/web/components/blood-banks/detail/blood-bank-detail-hero.tsx`
- `apps/web/components/blood-banks/detail/blood-bank-info-panel.tsx`
- `apps/web/components/blood-banks/detail/blood-bank-services-section.tsx`
- `apps/web/components/clinics/clinic-directory-card.tsx`
- `apps/web/components/clinics/clinic-directory-client.tsx`
- `apps/web/components/clinics/profile/clinic-contact-section.tsx`
- `apps/web/components/clinics/profile/clinic-doctors-section.tsx`
- `apps/web/components/clinics/profile/clinic-profile-header.tsx`
- `apps/web/components/clinics/profile/clinic-reviews-section.tsx`
- `apps/web/components/clinics/profile/clinic-source-section.tsx`
- `apps/web/components/clinics/profile/clinic-test-prices-section.tsx`
- `apps/web/components/contribute/contribute-how-it-works.tsx`
- `apps/web/components/contribute/contribute-source-consent.tsx`
- `apps/web/components/contribute/contribute-success-card.tsx`
- `apps/web/components/corrections/correction-form.tsx`
- `apps/web/components/doctors/doctor-directory-card.tsx`
- `apps/web/components/doctors/doctor-directory-results.tsx`
- `apps/web/components/doctors/profile/doctor-chambers-section.tsx`
- `apps/web/components/doctors/profile/doctor-profile-header.tsx`
- `apps/web/components/doctors/profile/doctor-qualifications-section.tsx`
- `apps/web/components/doctors/profile/doctor-reviews-section.tsx`
- `apps/web/components/help/help-center-client.tsx`
- `apps/web/components/home/blood-bank-section.tsx`
- `apps/web/components/home/diagnostic-directory-section.tsx`
- `apps/web/components/home/doctor-discovery-section.tsx`
- `apps/web/components/home/emergency-assistance-section.tsx`
- `apps/web/components/home/faq-section.tsx`
- `apps/web/components/home/hospital-highlight-section.tsx`
- `apps/web/components/home/price-comparison-section.tsx`
- `apps/web/components/home/service-categories-section.tsx`
- `apps/web/components/home/trust-transparency-section.tsx`
- `apps/web/components/home/visitor-guide-section.tsx`
- `apps/web/components/hospital-guide/guide-preparation-section.tsx`
- `apps/web/components/hospital-guide/guide-quick-contacts-section.tsx`
- `apps/web/components/hospital-guide/guide-steps-section.tsx`
- `apps/web/components/hospitals/hospital-contact-section.tsx`
- `apps/web/components/hospitals/hospital-feedback-section.tsx`
- `apps/web/components/hospitals/hospital-fees-section.tsx`
- `apps/web/components/hospitals/hospital-identity-section.tsx`
- `apps/web/components/hospitals/hospital-overview-section.tsx`
- `apps/web/components/hospitals/hospital-visitor-guide-section.tsx`
- `apps/web/components/pharmacies/detail/pharmacy-info-panel.tsx`
- `apps/web/components/pharmacies/pharmacy-directory-card.tsx`
- `apps/web/components/pharmacies/pharmacy-directory-client.tsx`
- `apps/web/components/search/global-search-client.tsx`
- `apps/web/components/shared/navbar-mobile-drawer.tsx`
- `apps/web/components/shared/navbar-user-menu.tsx`
- `apps/web/components/shared/public-navbar.tsx`
- `apps/web/components/shared/public-reviews-section.tsx`
- `apps/web/components/shared/review-submission-form.tsx`
- `apps/web/components/shared/source-attribution-section.tsx`
- `apps/web/components/tests/test-directory-client.tsx`
- `apps/web/components/tests/test-price-comparison-client.tsx`
- `apps/web/lib/auth-client.ts`
- `apps/web/package.json`
- `apps/web/types/account.type.ts`
- `apps/web/types/clinic.type.ts`
- `apps/web/types/doctor.type.ts`
- `apps/web/types/pharmacy.type.ts`
- `package-lock.json`
- `packages/api-client/src/community.ts`
- `packages/contracts/src/validators/diagnostic.validator.ts`
- `packages/contracts/tests/contracts.test.ts`

</details>

<details>
<summary>Earlier deletions for owner review (36)</summary>

- `apps/web/components/contribute/ambulance-contribute-form.tsx`
- `apps/web/components/contribute/blood-bank-contribute-form.tsx`
- `apps/web/components/contribute/clinic-contribute-form.tsx`
- `apps/web/components/contribute/doctor-chamber-list-fields.tsx`
- `apps/web/components/contribute/doctor-contribute-form.tsx`
- `apps/web/components/contribute/facility-base-fields.tsx`
- `apps/web/components/contribute/pharmacy-contribute-form.tsx`
- `apps/web/components/contribute/service-fee-list-fields.tsx`
- `apps/web/components/corrections/correction-full-edit-form.tsx`
- `apps/web/components/doctors/doctor-directory-client.tsx`
- `apps/web/constants/correction.constant.ts`
- `apps/web/hooks/use-demo-auth.ts`
- `apps/web/lib/contribute-action.ts`
- `apps/web/lib/correction-lookup.ts`
- `apps/web/lib/demo-auth.ts`
- `apps/web/mocks/account.mock.ts`
- `apps/web/mocks/ambulance.mock.ts`
- `apps/web/mocks/blood-bank.mock.ts`
- `apps/web/mocks/clinic-demo.mock.ts`
- `apps/web/mocks/clinic.mock.ts`
- `apps/web/mocks/contribute.mock.ts`
- `apps/web/mocks/doctor.mock.ts`
- `apps/web/mocks/gallery.mock.ts`
- `apps/web/mocks/help.mock.ts`
- `apps/web/mocks/home-directory.mock.ts`
- `apps/web/mocks/home.mock.ts`
- `apps/web/mocks/hospital-guide.mock.ts`
- `apps/web/mocks/hospital.mock.ts`
- `apps/web/mocks/pharmacy.mock.ts`
- `apps/web/mocks/review-demo.mock.ts`
- `apps/web/mocks/search.mock.ts`
- `apps/web/mocks/test.mock.ts`
- `apps/web/validators/account.validator.ts`
- `apps/web/validators/contribute.validator.ts`
- `apps/web/validators/correction.validator.ts`
- `apps/web/validators/review.validator.ts`

</details>

<details>
<summary>Restored from the earlier Phase 03 deletions (13)</summary>

- `apps/web/components/account/account-contributions-client.tsx`
- `apps/web/components/ambulances/ambulance-directory-client.tsx`
- `apps/web/components/blood-banks/blood-bank-directory-client.tsx`
- `apps/web/components/clinics/clinic-directory-client.tsx`
- `apps/web/components/clinics/profile/clinic-doctors-section.tsx`
- `apps/web/components/clinics/profile/clinic-reviews-section.tsx`
- `apps/web/components/clinics/profile/clinic-source-section.tsx`
- `apps/web/components/contribute/contribute-success-card.tsx`
- `apps/web/components/doctors/doctor-directory-results.tsx`
- `apps/web/components/doctors/profile/doctor-reviews-section.tsx`
- `apps/web/components/pharmacies/pharmacy-directory-client.tsx`
- `apps/web/components/tests/test-directory-client.tsx`
- `apps/web/components/tests/test-price-comparison-client.tsx`

</details>
