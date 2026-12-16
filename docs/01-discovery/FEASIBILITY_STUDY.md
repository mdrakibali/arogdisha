# Feasibility Study — Arogdisha

- **Document Status:** Draft (Phase 01 — Milestone A)
- **Technical Provisionality Note:** All technology evaluations below are **provisional** pending Phase 04 compatibility Proofs of Concept (PoCs) and Architecture Decision Records (ADRs).

---

## 1. Product Feasibility

- **User Demand & Problem–Solution Fit:** Desk research (`SRC-001`–`SRC-007`) and competitor gaps support strong potential demand for Bengali-first public hospital wayfinding and local diagnostic price transparency in Thakurgaon. However, **actual citizen demand remains a hypothesis until Milestone B field validation**.
- **Initial Pilot Scope:** Focusing on a single district ecosystem (Thakurgaon 250-bed General Hospital + surrounding centers/pharmacies) keeps manual verification and moderation manageable.

---

## 2. Technical Feasibility *(Provisional Pending Phase 04 PoCs)*

| Area | Assessment & Key Considerations |
| --- | --- |
| **Website & Admin Portal (ViNext vs. Next.js + OpenNext)** | ViNext is the preferred candidate for React/Tailwind v4/shadcn/ui on Cloudflare Workers, but ecosystem maturity and SSR/edge compatibility require a Phase 04 PoC. **Next.js + OpenNext** remains the documented fallback. |
| **Android App (Expo + NativeWind + SQLite)** | Expo + Expo Router + NativeWind + Expo SQLite is well-suited for offline-first Bengali directories and low-end Android devices; bundle size and offline sync performance require Phase 04/06 testing. |
| **Cloudflare-First Architecture & Hono** | Hono on Cloudflare Workers provides low-latency REST/OpenAPI APIs aligned with Cloudflare R2, Turnstile, and WAF. |
| **Database (Neon PostgreSQL vs. D1)** | Neon PostgreSQL + Drizzle ORM + Cloudflare Hyperdrive is preferred for relational/geospatial queries and portability; Hyperdrive connection pooling and cold-start latency require Phase 04/08 validation. |
| **Maps (MapLibre + OSM)** | MapLibre + OpenStreetMap avoids proprietary per-load Google Maps costs, but requires selecting a production-appropriate tile provider and respecting ODbL attribution. |
| **Offline Access & Direct APK Distribution** | Expo SQLite enables offline directory/emergency caching. Direct signed APK distribution via HTTPS + R2/website is technically straightforward, but introduces user trust/sideloading UX friction (`PROB-016` / `RISK-015`) that must be validated in Milestone B. |

---

## 3. Operational Feasibility

- **Data Collection & Freshness:** Initial Thakurgaon mapping is feasible via small-team field visits, but **ongoing freshness** (especially diagnostic prices and doctor schedules) is the primary operational bottleneck.
- **Moderation Capacity:** Community submissions reduce collection effort only if moderator capacity keeps pace with submission volume and spam/abuse filtering.

---

## 4. Economic Feasibility

> **Budget & Pricing Note:** No project budget is invented here, and free-tier availability is **not guaranteed** for production scale. Publicly retrieved pricing baselines (`2026-12-16`) are noted below for planning context only.

- **Domain & DNS:** Recurring annual domain registration cost (Cloudflare DNS/CDN/Turnstile/WAF baseline plans vary by tier).
- **Hosting & Compute (Cloudflare Workers):** Usage-based Workers pricing beyond free allowances.
- **Object Storage (Cloudflare R2, `cloudflare.com`, retrieved `2026-12-16`):** Standard storage `$0.0185/GB-month`, Class A writes `$4.50/million`, Class B reads `$0.36/million`, **$0 egress/bandwidth** (advantageous for APK distribution).
- **Database (Neon PostgreSQL, `neon.com`, retrieved `2026-12-16`):** Free tier exists (100 CU-hours, 1 GB/project, 5 GB egress, scale-to-zero), with usage-based Launch plan (`$0.106/CU-hour`) when exceeded; **Cloudflare Hyperdrive** requires a Workers Paid plan (verify in Phase 08).
- **Map Tiles:** Depends on chosen tile provider or self-hosted/R2-hosted vector tiles (unverified cost until Phase 04).
- **Field Research & Moderation:** Volunteer/team transport, mobile data, and ongoing human moderator time represent the largest non-infrastructure operational cost.

---

## 5. Legal, Ethical, and Safety Feasibility

Arogdisha operates in a sensitive civic healthcare domain. **Qualified local legal review in Bangladesh is mandatory before public pilot launch** for:

1. **Publishing Diagnostic & Service Prices:** Ensuring factual, non-defamatory, timestamped price comparisons do not trigger unfair-competition or misrepresentation disputes.
2. **Defamation & Harassment Reporting:** Ensuring internal moderation never publishes unverified allegations against identifiable doctors, staff, or facilities.
3. **Data Privacy & Compliance:** Confirming strict data minimization (no patient medical records, no NIDs) complies with applicable Bangladesh digital/privacy laws.
4. **Institutional Representation:** Clear Bengali/English disclaimers confirming Arogdisha is not an official government hospital app.
5. **Android APK Distribution:** Compliance with Android security/developer verification expectations and secure signing-key custody.

---

## 6. Capability Feasibility Classification

| Major Capability | Classification | Reasoning & Evidence |
| --- | --- | --- |
| **Hospital Directory & Bengali Wayfinding Guide** | `CONDITIONALLY_FEASIBLE` | Operates independently using DGHS registry (`SRC-001`) + public observation; requires Milestone B validation of user need. |
| **Emergency Contact Directory (Offline)** | `FEASIBLE` | National numbers (`16263`, `999`) verified; local numbers verifiable via field checks. |
| **Medicine Info & DGDA MRP Reference** | `FEASIBLE` | Official DGDA portal (`SRC-002`) provides public regulatory data; must exclude clinical advice. |
| **Pharmacy Directory & Map Discovery** | `CONDITIONALLY_FEASIBLE` | Feasible with OSM + field mapping; requires ongoing hours verification. |
| **Diagnostic Center Directory & Price Comparison** | `CONDITIONALLY_FEASIBLE` | High citizen value if accurate, but depends on provider cooperation/rate cards (`DS-007`) and freshness cadence. |
| **Doctor Directory & Schedules** | `REQUIRES_PARTNERSHIP` (for real-time) / `CONDITIONALLY_FEASIBLE` (baseline) | Baseline OPD/chamber hours feasible with timestamps; real-time absence accuracy requires facility cooperation. |
| **Community Corrections & Human Moderation** | `CONDITIONALLY_FEASIBLE` | Software is straightforward; sustainability depends on moderator capacity and anti-abuse controls. |
| **Safe Harassment / Incident Reporting** | `REQUIRES_VALIDATION` | High legal/retaliation sensitivity; requires legal review and strict non-public handling before inclusion. |
| **Direct Signed APK Distribution** | `REQUIRES_VALIDATION` | Technically feasible via R2/HTTPS, but citizen willingness to sideload outside Play Store is unverified. |
| **Live Hospital Queue / EHR Integration** | `NOT_RECOMMENDED` | Out of scope; requires unavailable internal hospital system access and poses high privacy/institutional barriers. |
