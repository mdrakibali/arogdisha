---
name: content-moderation
description: Implement or review Arogdisha community contributions, staged revisions, approved-only reviews, separate complaint workflows, and admin delegation. Use when working on contributions, reviews, complaints, or admin queues.
---

# Content Moderation — Arogdisha

Enforce `.agents/rules/13-healthcare-data-moderation.md` and `docs/02-requirements/USER_ROLES.md`:

1. **Controlled Contribution Categories (`BR-032`):** Restrict top-level contributions to `doctor`, `clinic/diagnostic`, `blood bank`, `pharmacy`, `ambulance`, and `corrections`. Route chamber schedules and test prices contextually under their parent entity.
2. **Live-Record Preservation (`BR-033`):** Store pending edits in staged revisions; never mutate published records until an authorized `Moderator` or `Admin` approves.
3. **Contributor Lifecycle (`BR-034`):** Allow Google-authenticated contributors to track, edit, withdraw, and resubmit their own `PENDING` or `NEEDS_REVISION` contributions.
4. **Approved-Only Ratings (`BR-035`):** Calculate public doctor, clinic, and blood bank ratings strictly from `APPROVED` reviews.
5. **Separate Complaint Workflow (`BR-036`):** Route complaints to the restricted `D15` moderation queue; never publish complaints as public reviews or expose complainant PII.
6. **Delegation & Audit (`BR-028`):** Support Admin-managed `Trusted Contributor` and `Verifier` delegation scoped by category/upazila (`D19`), recording an immutable `AuditEvent` for every moderation and role decision.
