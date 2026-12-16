# Business Rules — Arogdisha

- **Document Status:** `IN_REVIEW` (Phase 02)

| Rule ID | Domain | Rule Statement | Rationale | Exception Behavior | Verification Req. |
| --- | --- | --- | --- | --- | --- |
| `BR-001` | Public Info | Citizens must be able to browse all published healthcare information without registration. | Removes friction for rural/elderly/urgent users (`PROB-014`). | N/A (Admin Portal requires auth). | Public access test |
| `BR-002` | Public Info | Only `PUBLISHED` / moderator-approved records may appear in public endpoints and UIs. | Prevents unverified/malicious data exposure (`RISK-001`). | Draft/pending records visible only in Admin Portal. | API filter & moderation test |
| `BR-003` | Public Info | Published facility, price, and schedule records must include source attribution where applicable. | Builds citizen trust (`PR-003`). | Mark `Source: Community Verified` or `Field Observation` when no registry URL exists. | Payload & UI check |
| `BR-004` | Public Info | Unknown or missing fields must be explicitly displayed as "Unavailable" (`তথ্য পাওয়া যায়নি`), never inferred or fabricated. | Prevents misinformation. | Never substitute `0` or placeholder strings. | Empty/null UI test |
| `BR-005` | Verification | All community-submitted updates must enter `PENDING` review state before publication. | Enforces human-in-the-loop gate (`RISK-004`). | Automated rejection only for empty/malformed/rate-limited input. | Submission workflow test |
| `BR-006` | Verification | Verification approval requires supporting source/evidence metadata and an authorized Moderator/Admin identity. | Ensures accountability. | Hold in `NEEDS_INFO` if evidence is unclear. | Admin queue validation |
| `BR-007` | Verification | Time-sensitive records exceeding freshness thresholds must display a visible staleness indicator; corrections must preserve audit history rather than silently overwriting evidence. | Prevents stale-data trust erosion (`PROB-013`). | Archive prior price/schedule snapshot in history. | Staleness & audit check |
| `BR-008` | Diagnostic Prices | All prices must specify currency (`BDT` / `৳`) and unit (e.g., per test). | Prevents unit ambiguity. | Reject admin/submission entry without unit. | Validation schema check |
| `BR-009` | Diagnostic Prices | Equivalent test methods/variants (e.g., Digital X-Ray vs. Analog, single vs. panel) must be distinguished before comparison. | Prevents apples-to-oranges price comparisons. | Display separate test items if methods differ. | Catalog & UI check |
| `BR-010` | Diagnostic Prices | Diagnostic prices must display their source and verification/effective date. | Transparency (`FR-009`). | Hide unverified price if date/source missing. | UI & contract check |
| `BR-011` | Diagnostic Prices | Promotional/package prices must not be mixed with standard single-test prices without clear labeling. | Prevents misleading comparisons (`RISK-009`). | Tag promotional offers separately or exclude from baseline comparison. | Moderation checklist |
| `BR-012` | Diagnostic Prices | Missing diagnostic prices must never be represented as `0` BDT. | Prevents false "free" display. | Render "Price unavailable". | Null-handling test |
| `BR-013` | Diagnostic Prices | Price comparisons must use neutral sorting (e.g., price, distance, name) and never imply cheaper = higher or lower medical quality. | Neutrality (`RISK-010`). | Display neutral comparison disclaimer. | UI copy review |
| `BR-014` | Doctor Schedules | Doctor schedules must identify the exact facility/chamber location. | Doctors often practice at multiple sites. | Reject schedule without facility link. | Validation check |
| `BR-015` | Doctor Schedules | Published schedules must display `last_verified_at`. | Users need freshness context. | Show staleness badge if expired. | UI check |
| `BR-016` | Doctor Schedules | Unknown or changed schedules must be marked "Schedule unavailable" or "Needs verification". | Prevents wasted rural trips (`RISK-002`). | Never display unverified rumors. | UI check |
| `BR-017` | Doctor Schedules | Arogdisha must display a disclaimer that published schedules are last-known info and do not guarantee same-day doctor availability. | Manages expectations honestly. | Shown on all schedule views. | Copy & UX review |
| `BR-018` | Medicine | Official DGDA MRP and pharmacy-reported selling prices (R1.5+) must be stored and displayed separately. | Prevents confusing statutory MRP with retail quotes. | Omit selling price if unverified. | Schema & UI check |
| `BR-019` | Medicine | Medicine records must consistently pair generic name, brand, strength, dosage form, manufacturer, and pack size. | Prevents unit/strength confusion. | Show pack-size unit clearly. | Catalog validation |
| `BR-020` | Medicine | Arogdisha must never generate automated medication recommendations, dosage advice, or unauthorized brand substitutions. | Safety & legal boundary. | Include "Consult doctor/pharmacist" notice. | Content & AI guardrail |
| `BR-021` | Contributions | Public submissions must pass abuse protection (Turnstile + rate limiting). | Prevents spam/bots (`RISK-004`). | Return polite rate-limit message. | Security test |
| `BR-022` | Contributions | Sensitive harassment or misconduct reports (R1.5+) must have restricted moderator-only visibility. | Reporter safety (`RISK-007`). | Never expose on public pages. | Access control test |
| `BR-023` | Contributions | Public allegations against identifiable individuals must never be published automatically or without legal/editorial review. | Defamation & safety (`RISK-005`). | Reject/redact public-facing personal accusations. | Moderation SOP |
| `BR-024` | Contributions | Moderators must record a structured decision (`APPROVED` / `REJECTED` / `NEEDS_INFO`) and reason code. | Auditability. | Block status change without reason on rejection. | Admin UI validation |
| `BR-025` | Contributions | Public displays must never expose contributor/reporter phone numbers, emails, or personal identifiers. | Prevents retaliation (`RISK-007`). | Strip accidental PII during moderation. | Privacy audit |
| `BR-026` | Administration | Admin/Moderator access must follow least privilege (`USER_ROLES.md`). | Limits blast radius. | HTTP 403 on unauthorized routes. | RBAC test |
| `BR-027` | Administration | All administrative create, update, publish, archive, and moderation actions must be attributable to an authenticated actor. | Accountability. | Reject unauthenticated mutations. | Auth test |
| `BR-028` | Administration | Sensitive actions (publication, role change, archival, sensitive report view) must write an immutable audit event. | Forensics & governance. | Fail-closed or alert if audit write fails. | Audit log test |
| `BR-029` | Administration | Publishing and verification permissions must be explicit—draft editors without publish permission cannot bypass review. | Separation of duties. | Save as `DRAFT` only. | RBAC test |
