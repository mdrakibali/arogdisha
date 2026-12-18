# Frontend-to-Backend API Mapping (`apps/web` & `apps/admin`)

## 1. `apps/web` Public & Authenticated Routes

| Web Route | Data Source / Planned API | Auth |
| --- | --- | --- |
| `/`, `/search` | `GET /api/v1/home`, `GET /api/v1/search`, `GET /api/v1/clinics`, `GET /api/v1/doctors` | Public |
| `/hospitals`, `/hospital-guide` | `GET /api/v1/hospital`, `/hospital/departments`, `/hospital/services`, `/hospital/fees`, `/hospital/doctors`, `/hospital/contacts` | Public |
| `/doctors`, `/doctors/[slug]` | `GET /api/v1/doctors`, `GET /api/v1/doctors/:slug`, `GET /api/v1/doctors/:id/chambers` | Public |
| `/clinics`, `/clinics/[slug]` | `GET /api/v1/clinics`, `GET /api/v1/clinics/:slug`, `/clinics/:id/doctors`, `/chambers`, `/services`, `/tests` | Public |
| `/test-prices`, `/test-prices/[slug]` | `GET /api/v1/tests`, `GET /api/v1/tests/:slug`, `/tests/:id/prices`, `/tests/:id/facilities` | Public |
| `/blood-banks`, `/blood-banks/[slug]` | `GET /api/v1/blood-banks`, `/blood-banks/:slug`, `/blood-banks/:id/services`, `/blood-banks/:id/fees` | Public |
| `/ambulances`, `/ambulances/[slug]` | `GET /api/v1/ambulances`, `/ambulances/:slug`, `/ambulances/:id/fares` | Public |
| `/pharmacies`, `/pharmacies/[slug]` | `GET /api/v1/pharmacies`, `/pharmacies/:slug`, `/pharmacies/:id/services` *(medicines deferred to R1.5)* | Public |
| `/emergency`, `/help` | `GET /api/v1/emergency/contacts` | Public |
| `/contribute/*`, `/corrections` | `POST /api/v1/contributions` | Google Auth |
| `/account`, `/account/*` | `GET /api/v1/contributions/me`, `GET /api/v1/reviews/me` | Google Auth |
| `/about`, `/faq`, `/how-it-works`, `/privacy`, `/terms`, `/medical-disclaimer`, `/transparency` | Static editorial content | Public |

## 2. `apps/admin` Administration & Moderation Routes

| Admin Route | Planned API | Required Role |
| --- | --- | --- |
| `/` | `GET /api/v1/admin/overview` | `Verifier+` |
| `/hospitals`, `/hospitals/new`, `/hospitals/[id]` | `GET/POST/PATCH /api/v1/admin/hospitals` | `Moderator+` |
| `/doctors`, `/doctors/new`, `/doctors/[slug]` | `GET/POST/PATCH /api/v1/admin/doctors` | `Moderator+` |
| `/clinics`, `/blood-banks`, `/pharmacies-ambulances` | `GET/POST/PATCH /api/v1/admin/facilities` | `Moderator+` |
| `/specialties`, `/specialties/new`, `/specialties/[id]` | `GET/POST/PATCH /api/v1/admin/specialties` | `Admin` |
| `/medical-tests`, `/medical-tests/new`, `/medical-tests/[id]` | `GET/POST/PATCH /api/v1/admin/medical-tests` | `Admin` |
| `/test-prices`, `/test-prices/new`, `/test-prices/[id]` | `GET/POST/PATCH /api/v1/admin/test-prices` | `Verifier+` |
| `/submissions`, `/reviews`, `/verification` | `GET/POST /api/v1/admin/moderation/*` | `Verifier+` / `Moderator+` |
| `/contributors`, `/audit-log` | `GET/PATCH /api/v1/admin/users`, `/audit-log` | `Admin` |

