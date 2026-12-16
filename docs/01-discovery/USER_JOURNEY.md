# User Journey Mapping — Arogdisha

- **Document Status:** Draft (Phase 01 — Milestone A: Hypothesis-Based Journeys)
- **Scope Note:** These journeys represent **hypothesized current-state pain points** and **proposed future-state opportunities**. They do **not** define final website routes or mobile screen specifications (which belong to Phase 03).

---

## 1. Current-State Patient Journey (10 Stages)

| Stage | User Goal | User Actions | Information Needs | Potential Pain Points | Current Alternatives | Product Opportunities | Safety & Privacy Considerations | Research Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **1. Before Visiting Hospital** | Decide where/when to go and budget costs | Ask relatives, check social media, prepare money | OPD hours, doctor days, transport, expected fees | Unclear schedules; wasted trip risk | Phone calls to local contacts | Pre-visit hospital & schedule overview (offline-ready) | Avoid collecting patient symptoms/diagnosis | `PENDING_VALIDATION` |
| **2. Traveling to Hospital** | Reach facility safely and on time | Take bus/rickshaw/van from upazila to Sadar | Exact hospital location, emergency numbers | Poor connectivity en route; unfamiliar landmarks | Asking drivers/passersby | Offline map pin & emergency numbers | Minimal location data; no background tracking | `PENDING_VALIDATION` |
| **3. Arriving at Hospital** | Enter safely and orient oneself | Walk through main gate amid crowds | Entrance, ticket counter location, opening status | Overcrowding, broker (*dalal*) approach | Asking guards or strangers | Plain-Bengali "First 5 Minutes" arrival guide | Warn against unofficial intermediaries neutrally | `PENDING_VALIDATION` |
| **4. Finding Counters & Departments** | Get OPD ticket and reach right room | Wait in ticket queue, search for room/ward | Ticket fee, department Bengali/English name, floor | Confusing English signs; long wrong-line waits | Asking nurses, guards, other patients | Step-by-step department & counter guide | Do not disrupt hospital staff; no internal scraping | `PENDING_VALIDATION` |
| **5. Seeking Consultation** | See doctor and understand next steps | Wait for turn, receive prescription/test slip | Where to go next if tests/medicines are ordered | Rushed visits; unclear test names | Asking pharmacy staff to read slip | Neutral glossary of common test/dept names | **Never** store prescriptions or give medical advice | `PENDING_VALIDATION` |
| **6. Finding Prescribed Diagnostics** | Locate a reliable center for prescribed tests | Walk outside hospital or ask locals | Which centers do the test, registration status | Trial-and-error visits; broker steering | Asking brokers or nearby shopkeepers | Filterable diagnostic center directory | No pay-to-rank; show verification date | `PENDING_VALIDATION` |
| **7. Comparing Diagnostic Prices** | Avoid overpaying for tests | Visit multiple counters or accept first quote | Public hospital fee vs. private price range | Opaque pricing; financial stress | Verbal quotes at each center | Transparent test price comparison table | Require verified source & timestamp for prices | `PENDING_VALIDATION` |
| **8. Finding Pharmacies** | Buy prescribed medicines quickly & fairly | Search near hospital gate or market | Open pharmacies, medicine MRP reference | Closed pharmacies at night; price uncertainty | Walking street-by-street; MedEx/DGDA app | Pharmacy map + hours + DGDA MRP reference | Do not recommend brand substitutions clinically | `PENDING_VALIDATION` |
| **9. Returning Home** | Travel back safely with follow-up clarity | Keep emergency numbers for follow-up | Emergency ambulance, helpline `16263`, return info | Losing paper notes; no offline reference | Paper slips, phone contacts | Saved offline emergency & facility card | No personal health record storage | `PENDING_VALIDATION` |
| **10. Reporting Inaccurate Info / Concerns** | Flag wrong prices/hours or unsafe experiences | Want to warn others or report misconduct | Simple correction form; official GRS/`16263` info | Fear of retaliation; complex govt portals | Staying silent or posting on social media | Moderated correction flag + private safety guidance | **Never** publish unverified personal allegations or reporter PII | `PENDING_VALIDATION` |

---

## 2. Current-State vs. Proposed Future-State Flow

```mermaid
flowchart LR
    A["1. Pre-Visit Uncertainty"] --> B["2-3. Arrival & Broker Exposure"]
    B --> C["4-5. Counter & Dept Confusion"]
    C --> D["6-7. Opaque Diagnostic Steering"]
    D --> E["8-9. Pharmacy Search & Return"]
    E --> F["10. Silent Frustration / Stale Info"]
```

```mermaid
flowchart LR
    P1["1. Check Offline-Ready Bengali Guide"] --> P2["2-3. Arrive Oriented with Emergency Contacts"]
    P2 --> P3["4-5. Follow Plain-Bengali Dept Sequence"]
    P3 --> P4["6-7. Compare Verified Diagnostic Prices"]
    P4 --> P5["8-9. Locate Open Pharmacy & Save Contacts"]
    P5 --> P6["10. Flag Correction -> Human Moderator Review"]
```

---

## 3. Additional Role Journeys

### Caregiver Journey

1. **Prepares:** Searches Thakurgaon hospital OPD hours and emergency numbers on smartphone before accompanying an elderly parent.
2. **Navigates:** Uses offline-cached Bengali guide inside the hospital corridor where mobile signal is weak.
3. **Compares:** Checks verified diagnostic price ranges before walking to a diagnostic center.
4. **Contributes:** Flags a closed pharmacy or updated phone number for moderator review.

### Community Contributor Journey

1. **Observes:** Notices a diagnostic center's published rate board or changed opening hours during a local visit.
2. **Submits:** Fills a structured Bengali correction form with source details (excluding any patient PII or personal accusations).
3. **Tracks:** Receives confirmation that the submission is queued for human verification.

### Moderator Journey

```mermaid
flowchart TD
    M1["Receive Community Submission / Staleness Alert"] --> M2{"Contains PII or Unverified Allegation?"}
    M2 -- "Yes" --> M3["Reject & Redact Immediately"]
    M2 -- "No" --> M4["Verify Against Official / Field Source"]
    M4 -- "Verified" --> M5["Approve & Publish with Timestamp + Source"]
    M4 -- "Unconfirmed" --> M6["Hold / Request Secondary Check"]
```
