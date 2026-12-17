---
name: healthcare-data-verification
description: Audit and implement healthcare data provenance, multi-chamber doctor models, blood bank service-fee rules, and verification history in Arogdisha. Use when working on facility, doctor, test price, or verification features.
---

# Healthcare Data Verification — Arogdisha

Enforce `.agents/rules/13-healthcare-data-moderation.md` and `docs/02-requirements/BUSINESS_RULES.md`:

1. **Thakurgaon Scope & Disclaimers:** Scope initial data to Thakurgaon district; preserve non-government, non-diagnostic, and non-dispatch disclaimers.
2. **Multi-Chamber Doctors:** Model one doctor identity with controlled specialty categories (`BR-031`) and multiple independent chambers—each with its own weekly days, time slots, fees, contacts, source, and verification history (`BR-014`).
3. **Comparable Diagnostic Prices:** Pair test prices with standardized test definitions, method distinctions (`BR-009`), currency (`BDT`), unit, source, and `last_verified_at`. Sort neutrally without implying clinical quality rankings (`BR-013`).
4. **Blood Banks (No Sales):** Allow transfusion-related services, tests, and service fees only; reject any blood-sale language or pricing (`BR-030`).
5. **Zero Fabrication:** Never invent placeholder prices, doctor schedules, availability counts, or verification timestamps. Render missing fields explicitly as unavailable (`BR-004`).
