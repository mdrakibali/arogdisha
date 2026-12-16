# Non-Functional Requirements — Arogdisha

- **Document Status:** `IN_REVIEW` (Phase 02 — Provisional Targets)
- **Important Note:** All numeric targets below are **provisional engineering goals**, not claimed benchmarks. Actual compliance and performance must be measured in Phase 04–10 testing.

---

## 1. Performance (`NFR-001` – `NFR-005`)

| ID | Category | Requirement & Provisional Target | Rationale | Validation Method |
| --- | --- | --- | --- | --- |
| `NFR-001` | Web Loading & CWV | Target LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 on simulated 3G/mid-tier mobile | Rural/low-bandwidth users (`SRC-005`) | Lighthouse / Playwright perf trace (Phase 10) |
| `NFR-002` | API Response | Target p95 API read latency ≤ 300ms at edge (excluding cold-start outliers) | Snappy directory/price lookups | API load/latency test (Phase 09–10) |
| `NFR-003` | Search & Pagination | Directory/search endpoints must paginate (default ≤ 20 items) and respond smoothly | Prevents heavy mobile payloads | Integration & UI test (Phase 05–10) |
| `NFR-004` | Android Startup & Low-End | Android app must run reliably on entry-level devices (e.g., 2–3 GB RAM, Android 8.0+) with cold start ≤ 3.5s | Affordable rural Android devices (`SRC-005`) | Device/emulator profiling (Phase 06, 10) |
| `NFR-005` | Low-Bandwidth & Media | Optimize/compress images and minimize initial JS/asset bundles | Reduces mobile data cost | Bundle analyzer & network throttling (Phase 05, 10) |

---

## 2. Accessibility (`NFR-006` – `NFR-009`)

| ID | Category | Requirement & Provisional Target | Rationale | Validation Method |
| --- | --- | --- | --- | --- |
| `NFR-006` | WCAG & Screen Readers | Target **WCAG 2.2 Level AA** for Web/Admin and semantic screen-reader labels on Android | Elderly & visually impaired access (`PROB-015`) | Automated axe/a11y + manual screen reader audit (Phase 10) |
| `NFR-007` | Keyboard & Touch Targets | Full keyboard navigation on Web/Admin; minimum **44×44 pt / 48×48 dp** touch targets | Motor/elderly usability | Manual & component audit (Phase 05–06) |
| `NFR-008` | Bengali Typography & Contrast | Readable Bengali font rendering, ≥ 4.5:1 text contrast, and support up to 200% text scaling | Low-literacy & elderly readability (`PROB-014`, `PROB-015`) | Visual & scaling test (Phase 03, 10) |
| `NFR-009` | Clear Validation & Literacy | Plain-Bengali labels, icon pairing, and actionable error messages | Reduces form abandonment | Phase 07 field usability validation |

---

## 3. Security (`NFR-010` – `NFR-012`)

| ID | Category | Requirement & Provisional Target | Rationale | Validation Method |
| --- | --- | --- | --- | --- |
| `NFR-010` | Transport, Auth & RBAC | Enforce HTTPS everywhere; secure session management; least-privilege RBAC for Admin/Moderator | Protects moderation integrity (`RISK-004`) | Security review & auth tests (Phase 09–10) |
| `NFR-011` | Input, Abuse & Audit | Strict Zod input validation, XSS/CSRF protections, Turnstile + rate limiting on public submissions, immutable audit logs for admin actions | Prevents spam & tampering | Automated security & penetration checks (Phase 10) |
| `NFR-012` | APK Signing & Custody | Release APKs must be cryptographically signed with keys stored outside Git, served over HTTPS with published SHA-256 checksums | Prevents APK tampering (`RISK-015`) | Release pipeline & checksum check (Phase 11) |

---

## 4. Privacy (`NFR-013` – `NFR-015`)

| ID | Category | Requirement & Provisional Target | Rationale | Validation Method |
| --- | --- | --- | --- | --- |
| `NFR-013` | Data Minimization & GPS | No patient medical records, NIDs, or mandatory registration; location permission strictly optional | Core privacy boundary (`RISK-006`) | Schema & UI privacy audit (Phase 08, 10) |
| `NFR-014` | Safe Contributions | Publicly hide contributor/reporter identities; strip accidental PII during moderation | Prevents retaliation (`RISK-007`) | Moderation SOP & API payload audit |
| `NFR-015` | Retention & Deletion | Define retention windows for submission logs and honor user data deletion requests where accounts exist | Legal & privacy compliance | Legal compliance review (pre-Phase 11) |

---

## 5. Reliability, Maintainability, Compatibility & Scalability (`NFR-016` – `NFR-024`)

| ID | Category | Requirement & Provisional Target | Rationale | Validation Method |
| --- | --- | --- | --- | --- |
| `NFR-016` | Graceful Failure & Offline | Web/Android must degrade gracefully on network errors; Android falls back to SQLite cache | Intermittent connectivity (`PROB-016`) | Offline & fault-injection testing (Phase 10) |
| `NFR-017` | Backup & Integrity | Automated database backups and verification timestamps on time-sensitive records | Data durability & trust | Backup restore drill (Phase 11) |
| `NFR-018` | Monitoring & Recovery | Centralized error logging and uptime health checks in production | Rapid incident response | Staging/pilot monitoring check (Phase 11) |
| `NFR-019` | Modularity & Contracts | Shared TypeScript/Zod API contracts across monorepo; ≤ ~250 lines/file guideline where practical | Prevents frontend/backend drift | CI lint, typecheck & contract tests (Phase 04+) |
| `NFR-020` | Automated Testing | Unit, integration, and E2E test coverage across critical flows (Vitest, Playwright, RNTL, Maestro) | Regression safety | CI test suite execution (Phase 04–10) |
| `NFR-021` | Web & Mobile Compatibility | Support evergreen Chromium/Firefox/Safari mobile/desktop browsers and Android 8.0+ (API 26+) | Broad citizen device coverage | Cross-browser & Android matrix test (Phase 10) |
| `NFR-022` | Bengali Font Rendering | Consistent Unicode Bengali rendering across Web and Android without broken conjuncts (*juktakkhor*) | Essential for readability | Visual device testing (Phase 05–06) |
| `NFR-023` | Cloudflare Portability | API and database layer (Hono + Drizzle + PostgreSQL) must remain portable and avoid unnecessary vendor lock-in | Mitigates `RISK-017` | Architecture review (Phase 08) |
| `NFR-024` | Multi-District Scalability | Data model and search must scope by Division/District/Upazila to scale beyond Thakurgaon without schema rewrite | Future Bangladesh expansion | Domain & schema review (Phase 08) |
