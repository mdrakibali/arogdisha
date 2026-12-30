---
name: content-moderation
description: Implement or review Arogdisha community contributions, staged revisions, approved-only reviews, and publishing after three days. Use when working on contributions, reviews, or admin moderation queues.
---

# Content Moderation — Arogdisha

## Activation & Required Inputs
- **Activate when:** Building or auditing contribution forms, account tracking, ratings/reviews, or Admin moderation queues (`D04`, `D05`, `D11`, `D17`, `D19`).
- **Inputs:** `docs/02-requirements/USER_ROLES.md`, `BUSINESS_RULES.md` (`BR-021`–`035`; `BR-036` complaints is removed from current scope), `docs/03-design/ADMIN_DESIGN.md`.
- **Authoritative Rules:** `.agents/rules/07-security-privacy.md`, `13-healthcare-data-moderation.md`.

## Step-by-Step Execution
1. **Enforce 6 Contribution Categories (`BR-032`):** Restrict top-level categories to `doctor`, `clinic/diagnostic`, `blood bank`, `pharmacy`, `ambulance`, and `corrections`. Route chamber schedules and test prices contextually under their parent entity.
2. **Isolate Staged Revisions (`BR-033`):** Store pending edits separately so the live published record remains unchanged until an `Admin` approves or `BR-038` publishes it ([ADR-0011](../../../docs/adr/ADR-0011-publish-after-three-days.md)).
3. **Support Contributor Lifecycle (`BR-034`):** Allow Google-authenticated contributors to track, edit, withdraw, and resubmit their own `PENDING` or `NEEDS_REVISION` items.
4. **Enforce Approved-Only Ratings (`BR-035`):** Calculate public star averages and review counts strictly from `APPROVED` reviews.
5. **Complaints Removed (`BR-036`):** The Complaints module is removed from current scope and has no route, table, or contract; do not implement it or repurpose reviews for it without an owner decision. Unverified allegations against identifiable individuals must not be published through reviews or contributions.
6. **Audit (`BR-028`):** Only `USER` and `ADMIN` exist. Write an `AuditEvent` for every moderation, automatic publication, undo and role decision.

## Error, Verification & Deliverables
- **Fallback:** If a submission contains accidental PII (phone/NID), hold in `NEEDS_REVISION` or redact before approval.
- **Verify:** Test live-record preservation, approved-only rating math, review-author PII exclusion, and RBAC boundaries.
- **Deliverables:** Moderation/contribution implementation or audit report with test evidence.
