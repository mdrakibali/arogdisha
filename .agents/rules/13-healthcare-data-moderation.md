---
trigger: model_decision
description: Healthcare data provenance, publication moderation, pricing, reviews, and privacy boundaries.
---

# 13 — Healthcare Data Integrity & Moderation

## Purpose
Enforce Arogdisha's non-negotiable civic healthcare accuracy, transparency, and moderation boundaries (`BR-001`–`BR-038`).

## Mandatory Requirements
- **Scope & Identity:** Initial scope is **Thakurgaon district only**. Maintain clear non-government, non-diagnostic, and non-ambulance-dispatch disclaimers.
- **Doctors & Chambers (`BR-014`, `BR-031`):** Use controlled specialty categories; support multiple independent chambers per doctor identity, each with its own weekly days, time slots, fees, contacts, source, and verification history.
- **Clinics, Diagnostics & Blood Banks (`BR-008`–`013`, `BR-030`):** Clinics/diagnostics support multiple services and comparable, sourced test prices (`Unavailable` / `null`, never `0`; neutral sort). Blood banks publish transfusion-related services, tests, and service fees only—**no blood sales**.
- **Directions (`BR-037`):** `/map` shows published map points on OpenStreetMap. Road distance and travel time come from the routing service and are labelled approximate; **never fabricate distances or ETAs**. A straight-line distance must be labelled "সোজা দূরত্ব". Send the visitor's position only to the routing service after they ask for a route, and never store it ([ADR-0004](../../docs/adr/ADR-0004-in-app-map-and-routing.md)). A place without a map point keeps an external Google Maps link.
- **Contributions & Live Records (`BR-032`–`034`):** Allow only 6 top-level categories (`doctor`, `clinic/diagnostic`, `blood bank`, `pharmacy`, `ambulance`, `corrections`); manage chamber schedules and test prices contextually under their parent entity. Preserve current published records unchanged while staged revisions await approval. Without an admin, only chamber days and times that two people confirm ([ADR-0005](../../docs/adr/ADR-0005-community-confirmed-times.md)), and chamber times, opening hours and plain reviews after three days ([ADR-0011](../../docs/adr/ADR-0011-publish-after-three-days.md)), may go public (`BR-038`). Phone numbers, names, addresses, fees, prices, blood banks and new records always need an admin. Support contributor tracking, editing, withdrawal, and resubmission.
- **Ratings (`BR-035`):** Calculate public doctor/clinic/blood-bank ratings from **`APPROVED` reviews only**.
- **Complaints (`BR-036`) — removed from current scope:** the owner removed the Complaints module (`docs/backend/ER_DIAGRAM.md`, `docs/backend/API_ROUTES.md`); it has no route, table, or contract. Do not implement or route complaints, and do not repurpose reviews as a complaint channel, without an owner decision.

## Prohibited Practices
- Fabricating doctor schedules, prices, availability, reviews, registration numbers, or verification timestamps.
- Publishing unmoderated directory submissions outside `BR-038` (community posts follow [ADR-0006](../../docs/adr/ADR-0006-community-posts-and-blood-donors.md)), unverified personal allegations against identifiable individuals (applies to reviews and contributions), AI placeholder photos as real facilities (`18:138`), or medical diagnosis/prescriptions.

## Verification & Related Docs
- **Check:** `healthcare-data-verifier` audit + `.agents/skills/healthcare-data-verification/SKILL.md` and `content-moderation/SKILL.md`.
- **Related:** `docs/02-requirements/BUSINESS_RULES.md`, `healthcare-data-verifier.md`.
