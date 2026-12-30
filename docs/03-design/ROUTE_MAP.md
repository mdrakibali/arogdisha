# Canonical Route Map — Arogdisha

- **Document Status:** `IN_REVIEW`
- **Boundary Notice:** Maps every approved Release `1.0` route to its Figma frame ID(s), requirement IDs (`FR-*` / `FEAT-*`), access role, key components, and interaction states. Application routing files belong to Phase 04+.

---

## 1. Public Website Routes (Anonymous Browsing)

| Route | Purpose | Desktop Figma | Mobile Figma | Reqs (`FR`/`FEAT`) | Access | Key States |
| --- | --- | --- | --- | --- | --- | --- |
| `/` | Homepage & 8-category discovery | `4:103`, `68:1288` | `51:158` (`M01`) | `FR-013`, `FR-022` | Guest / All | Loading, search, signed-in header |
| `/hospitals` & `/hospitals/[slug]` | Thakurgaon 250-bed Hospital profile & departments | `16:81` | `51:260` (`M02`) | `FR-001`–`003`, `FEAT-HOSP-001`–`003` | Guest | Verified badge, unavailable fallback, external Maps link |
| `/hospital-guide` | Plain-Bengali OPD & counter wayfinding guide | `21:116` | *Missing (`390px`)* | `FR-002`, `FEAT-HOSP-002` | Guest | Step cards, emergency callout |
| `/doctors` | Doctor directory with controlled specialty & upazila filters | `21:375` | `51:291` (`M03`) | `FR-004`, `FR-006`, `FEAT-DOC-001` | Guest | Filter empty state, reset filters |
| `/doctors/[slug]` | Doctor profile, multi-chamber schedules & approved reviews | `21:515`, `44:163`, `44:301` | `51:337` (`M04`) | `FR-005`, `FR-030`, `FEAT-DOC-002`, `FEAT-REV-001` | Guest (read) / User (review/edit) | Independent chambers, stale badge, approved-only rating |
| `/clinics` & `/clinics/[slug]` | Clinic & diagnostic directory and services/tests | `21:647`, `21:785`, `44:439`, `44:579` | `51:365` (`M05`), `51:410` (`M06`) | `FR-007`, `FR-030`, `FEAT-DIAG-001`, `FEAT-REV-001` | Guest (read) / User (review/edit) | Services list, test table, external Maps link, reviews |
| `/tests` | Standardized medical test directory | `21:898` | `51:491` (`M08`) | `FR-008`, `FEAT-DIAG-002` | Guest | Search, method distinction, empty state |
| `/test-prices` | Comparable, sourced test price comparison | `21:1015`, `49:200`–`49:725` | `51:537` (`M09`) | `FR-009`, `FEAT-DIAG-003` | Guest | Neutral sort, `Unavailable` (never `0`), stale badge |
| `/blood-banks` & `/blood-banks/[slug]` | Blood bank directory & transfusion service fees (no sales) | `21:1333`, `21:1448`, `44:719`, `44:842` | `51:440` (`M07`) | `FR-026`, `FR-030`, `FEAT-BLOOD-001` | Guest (read) / User (review/edit) | Non-sale disclaimer, service fees, reviews |
| `/pharmacies` & `/pharmacies/[slug]` | Pharmacy directory & details | `21:1121`, `21:1235`, `44:965` | `51:683` (`M14`) | `FR-010`, `FEAT-PHARM-001` | Guest | Opening hours / unavailable fallback, Maps link |
| `/ambulances` & `/ambulances/[slug]` | Ambulance directory & contact details | `21:1546`, `21:1664` | *Missing (`390px`)* | `FR-027`, `FEAT-AMB-001` | Guest | Call link, coverage area, non-dispatch disclaimer |
| `/emergency` | Emergency contacts (`16263`, `999`, local) | `21:2015` | `51:741` (`M16`) | `FR-014`, `FEAT-ASSIST-001` | Guest | One-tap `tel:` links, non-dispatch disclaimer |
| `/search` | Global Bengali/English search | `21:1762` | *Missing (`390px`)* | `FR-013`, `FEAT-SEARCH-001` | Guest | Grouped results, empty-search tips |
| `/help` & `/complaint-guidance` | Help centre & GRS/`16263` complaint guidance | `21:2124`, `21:2244` | *Missing (`390px`)* | `FR-015`, `FEAT-ASSIST-002` | Guest | Official external links |
| `/experiences` & `/experiences/[id]` | Public approved experience feed & detail | `39:130`, `44:1099`, `45:176`, `45:257` | `51:573` (`M10`), `51:610` (`M11`) | `FR-030`, `FEAT-REV-001` | Guest | Approved-only feed, report post overlay (`49:165`) |
| `/about`, `/contact`, `/privacy`, `/terms`, `/disclaimer` | Trust, transparency, and legal pages. `/about` also holds how the site works and its sources (`/about#sources`); the FAQ is in `/help#faq` | `22:630`–`22:996`, `22:1267`–`22:1456` | *Missing (`390px`)* | `FR-022`, `NFR-013` | Guest | Static informational views |
| `/nearby` | Hospitals, clinics, blood banks and pharmacies in one list, nearest first after the visitor shares a position | *None (2026-12-25)* | *None* | `FR-012`, `FEAT-MAP-002` | Guest | Position not shared, refused, unavailable, no coordinates |
| `/map` | Places on an OpenStreetMap map, the route to one of them and turn-by-turn directions; `?to=<slug>` opens a place | *None (2026-12-25)* | *None* | `FR-012`, `FEAT-MAP-002` | Guest | Map loading, map unavailable, place without a map point, position refused, route failed, arrived |
| `/broker-warning` | What brokers say, the published hospital fees, and whom to call | *None (2026-12-25)* | *None* | `FR-015`, `FEAT-ASSIST-002` | Guest | Static text with published fees |
| `/saved` | Places and doctors the visitor saved to their account | *None (2026-12-25)* | *None* | `FR-013` | Guest | Empty, populated |
| `/community` & `/community/[id]` | Questions, blood requests and local notices with comments | *None (2026-12-30)* | *None* | ADR-0006 | Guest (read) / User (write) | Empty, populated, hidden, resolved |
| `/blood-donation` | Volunteer donors by group and upazila, one tap to call. `/blood-donors` redirects here | *None (2026-12-30)* | *None* | ADR-0006 | Guest (read, call) / User (join) | Empty, populated, joined, paused |
| `/blood-donation/join` | Join, change or leave the donor list | *None (2026-12-30)* | *None* | ADR-0006 | User | New, joined, paused, load error |
| `/blood-donation/card` | Make, download and share an "আমি রক্তদাতা" picture. Drawn in the browser, nothing is stored | *None (2026-12-30)* | *None* | ADR-0006 | Guest | No group yet, ready, wrong count or date, drawing error |
| `/assistant` | AI search: a health problem, test, blood, ambulance, pharmacy, clinic or doctor in the visitor's own words | *None (2026-12-30)* | *None* | ADR-0007 | Guest | Answer, emergency, unavailable |

---

## 2. Authenticated Citizen, Contribution & Account Routes (Google Auth)

| Route | Purpose | Desktop Figma | Mobile Figma | Reqs (`FR`/`FEAT`) | Access | Key States |
| --- | --- | --- | --- | --- | --- | --- |
| `/login` | Google OAuth sign-in entry | `39:251`, `68:1733`, `69:2296`, `75:1562` | `51:633` (`M12`) | `FR-028`, `NFR-010` | Guest → User | OAuth prompt, error/retry (`22:1548`) |
| `/contribute` | Contribution hub (6 categories) & entity forms | `21:2422`, `56:188`–`77:2067` | *Missing (`390px`)* | `FR-028`, `FEAT-COMM-002` | User (Google Auth) | 6 categories, contextual chamber/service edits, login gate |
| `/corrections` | Information correction form | `21:2329` | *Missing (`390px`)* | `FR-016`, `FEAT-COMM-001` | User (Google Auth) | Staged revision, confirmation (`49:173`) |
| `/submit-complaint` | Separate citizen complaint submission | `21:2519` | `51:652` (`M13`) | `FR-018`, `FEAT-COMM-003` | User (Google Auth) | Confidential notice, PII warning, confirmation (`51:719`) |
| `/review/[type]/[id]` | Doctor / Clinic / Blood Bank review form | `55:158`, `55:291`, `55:421` | *Missing (`390px`)* | `FR-030`, `FEAT-REV-001` | User (Google Auth) | Star rating (`60:275`), moderation notice (`59:206`) |
| `/account` | Account profile & edit public profile | `22:129`, `69:2174` | *Missing (`390px`)* | `FR-028` | User | Profile summary, edit state |
| `/account/contributions` | Track, edit, withdraw & resubmit contributions | `22:328`, `69:1428`–`69:1803` | *Missing (`390px`)* | `FR-029`, `FEAT-COMM-002` | User | Pending/Needs-Revision/Withdrawn, withdraw modal (`53:269`) |
| `/account/reviews` | View & edit own reviews | `22:228`, `69:1928`, `69:2051` | *Missing (`390px`)* | `FR-030` | User | Populated, edit state |
| `/account/complaints` | View own submitted complaints (status only) | `22:428`, `53:157` | *Missing (`390px`)* | `FR-018` | User | Confidential status tracking |
| `/account/settings` | Account preferences & sign-out | `22:528` | *Missing (`390px`)* | `NFR-015` | User | Session/account controls |

---

## 3. Admin & Moderation Portal Routes (Desktop-First)

| Route | Purpose | Desktop Figma | Reqs (`FR`/`FEAT`) | Access |
| --- | --- | --- | --- | --- |
| `/admin` | Workspace overview & queues | `52:587` (`D01`) | `FR-019`–`021` | Verifier / Moderator / Admin |
| `/admin/doctors` & `/admin/doctors/[id]` | Doctor directory & multi-chamber editor | `57:1089` (`D07`), `57:1241` (`D08`), `59:329` | `FR-005`, `FR-020` | Moderator / Admin |
| `/admin/clinics` & `/admin/clinics/[id]` | Clinics/diagnostics & service editor | `52:621` (`D02`), `57:1866` (`D12`), `57:2138` (`D16`) | `FR-007`, `FR-020` | Moderator / Admin |
| `/admin/blood-banks` & `/admin/blood-banks/[id]` | Blood banks & service fee editor | `57:1413` (`D09`), `57:2002` (`D13`) | `FR-026`, `FR-020` | Moderator / Admin |
| `/admin/pharmacies-ambulances` | Pharmacies & ambulance management | `57:1565` (`D10`) | `FR-010`, `FR-027`, `FR-020` | Moderator / Admin |
| `/admin/test-prices` & `/admin/test-prices/[id]` | Standardized test prices & editor | `57:2274` (`D14`), `57:2688` (`D18`) | `FR-009`, `FR-020` | Moderator / Admin |
| `/admin/submissions` & `/admin/submissions/[id]` | New contribution & edit review queue | `57:1716` (`D11`), `57:2576` (`D17`) | `FR-021`, `FEAT-ADMIN-003` | Verifier / Moderator / Admin |
| `/admin/reviews` & `/admin/reviews/[id]` | Public ratings & reviews moderation | `52:710` (`D04`), `52:752` (`D05`) | `FR-031`, `FEAT-ADMIN-006` | Moderator / Admin |
| `/admin/community` | Show or hide community posts and comments | *None (2026-12-30)* | ADR-0006 | Moderator / Admin |
| `/admin/complaints` | Separate restricted complaint queue | `57:2426` (`D15`) | `FR-018`, `FR-031` | Moderator (Assigned) / Admin |
| `/admin/verification` | Record freshness & source verification | `52:671` (`D03`) | `FR-020`, `FR-021` | Verifier / Moderator / Admin |
| `/admin/audit-log` | Immutable moderation & role audit log | `52:792` (`D06`) | `BR-028`, `FR-020` | Admin (Moderator limited) |
| `/admin/contributors` | Contributor & verifier delegation | `62:1699` (`D19`) | `FR-031`, `FEAT-ADMIN-006` | Admin |

---

## 4. Deferred Routes (Not in Release `1.0`)

- `/download` (`22:1087`) and `/apk-install` (`22:1186`) — **Deferred** with Android native application (`FEAT-PLATFORM-003`).
- Android Native Screens `A01`–`A07` (`52:257`–`52:549`) — **Deferred** (`FEAT-PLATFORM-002`).
