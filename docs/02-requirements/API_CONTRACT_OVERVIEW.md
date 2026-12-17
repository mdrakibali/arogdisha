# Preliminary API Contract Overview — Arogdisha

- **Document Status:** `IN_REVIEW` (Phase 02 — Frontend-First Contract Overview)
- **Boundary Notice:** Defines conceptual operations and conventions for **shared contracts and mock APIs** (Phases 04–07). Final REST routes, Hono handlers, and production OpenAPI specs belong to **Phase 08–09**. All sample payloads below are **synthetic / fictional**.

---

## 1. Contract Conventions

- **Stable IDs:** Opaque string/UUID identifiers (e.g., `fac_01j...`).
- **Versioning:** Conceptual `/v1/` prefix for future stability.
- **Pagination:** Cursor or page/limit envelope (`items`, `page`, `limit`, `total`, `hasMore`).
- **Error Envelope:** `{ error: { code, messageBn, messageEn, details? } }` (never expose stack traces).
- **Nullable / Unavailable Data:** Missing prices or schedules must be `null` (never `0` or `"N/A"`).
- **Verification Metadata:** Every public record includes `source`, `lastVerifiedAt` (ISO-8601 UTC), and `isStale` (boolean/hint).
- **Directions & Coordinates:** Facility addresses include an optional external Google Maps URL (`googleMapsUrl`); never return fabricated distances or ETAs.
- **Public vs. Restricted Fields:** Public responses strictly exclude `PENDING` submissions, staged edits, unapproved reviews, restricted complaints, internal moderator notes, and contributor PII.

---

## 2. Conceptual Operations Matrix

| Operation | Consumer | Input / Filters / Sort / Pagination | Expected Output | Auth / RBAC | Error Cases | Freshness & Privacy | Feature / FR |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **List / Search Hospitals** | Web *(Android deferred)* | `district=thakurgaon`, `upazila`, `q`, `page`, `limit` | Paginated published hospital summaries + verification metadata + `googleMapsUrl` | Public (`Guest`) | `400` invalid query | Published only; no PII | `FEAT-HOSP-001`, `FR-001` |
| **Get Hospital Details & Guide** | Web | `facilityId` | Profile, departments, OPD hours, wayfinding steps, official fees | Public (`Guest`) | `404` not found | Explicit `null` for missing sections | `FEAT-HOSP-002`, `FR-002` |
| **List / Filter Doctors** | Web | `specialty`, `upazila`, `facilityId`, `q`, pagination | Doctor summaries + controlled specialty + chambers + approved rating summary | Public (`Guest`) | `400` invalid filter | Published only | `FEAT-DOC-001`, `FR-004` |
| **Get Doctor Details & Chambers** | Web | `doctorId` | Profile + independent chambers (days, slots, fees, contacts, `lastVerifiedAt`, verification history) + approved reviews | Public (`Guest`) | `404` not found | `isStale` flag if expired | `FEAT-DOC-002`, `FR-005` |
| **List Clinics, Diagnostics & Tests** | Web | `q`, `category`, `upazila`, pagination | Clinic/diagnostic summaries (services + tests) or standardized `MedicalTest` catalog | Public (`Guest`) | `400` invalid query | Published only | `FEAT-DIAG-001`–`002`, `FR-007`–`008` |
| **Compare Diagnostic Test Prices** | Web | `testId`, `upazila`; sort by `price_asc` / `name` | Equivalent offerings with `amount`, `unit`, `source`, `lastVerifiedAt` | Public (`Guest`) | `404` test not found | `amount: null` if unavailable; neutral sort | `FEAT-DIAG-003`, `FR-009` |
| **List Blood Banks & Ambulances** | Web | `upazila`, `serviceType`, `q`, pagination | Blood banks (transfusion services, tests, service fees — no blood sales) & ambulances | Public (`Guest`) | `400` invalid query | Explicit non-sale disclaimer | `FEAT-BLOOD-001`, `FEAT-AMB-001`, `FR-026`–`027` |
| **List Pharmacies & Medicines (R1.5)** | Web | `q`, `openNow`, `upazila`, pagination | Pharmacy list (R1.0) + DGDA medicine MRP (R1.5) | Public (`Guest`) | `400` invalid filter | Separate MRP vs. reported price | `FEAT-PHARM-001`–`002`, `FR-010`–`011` |
| **Global Search** | Web | `q` (BN/EN), `limit` | Grouped results (hospitals, doctors, clinics, blood banks, pharmacies, ambulances, tests) | Public (`Guest`) | `400` empty query | Published only | `FEAT-SEARCH-001`, `FR-013` |
| **Get Emergency Contacts & Guides** | Web | `district=thakurgaon` | `16263`, `999`, local verified numbers, GRS guides | Public (`Guest`) | `500` fallback to static | Non-dispatch disclaimer | `FEAT-ASSIST-001`–`002`, `FR-014`–`015` |
| **Submit / Track / Edit / Withdraw / Resubmit Contribution** | Web | `category` (6 allowed), `payload`, optional `targetId` | `{ contributionId, status: "PENDING" }` or user's contribution list | `User`, `Trusted Contributor` (Google Auth) | `401`, `400`, `409`, `429` | Live record preserved until approved | `FEAT-COMM-001`–`002`, `FR-016`, `FR-028`–`029` |
| **Submit / Read Ratings & Reviews** | Web | `targetType` (`doctor`/`clinic`/`blood_bank`), `targetId`, `rating`, `comment` | Approved reviews list + approved-only aggregate; `PENDING` on submit | Read: `Guest`; Write: `User` (Google Auth) | `401`, `400` | Approved-only avg (`BR-035`) | `FEAT-REV-001`, `FR-030` |
| **Submit Complaint** | Web | `targetType`, `targetId`, `category`, `details` | `{ complaintId, status: "PENDING" }` (restricted) | `User` (Google Auth) | `401`, `400` | Strictly non-public (`BR-036`) | `FEAT-COMM-003`, `FR-018` |
| **Admin Auth, Moderation, Delegation & Audit** | Admin Portal | Credentials / `queueType` (`contributions`/`reviews`/`complaints`), `delegateRole` | Session + separate queues + delegation + immutable audit trail | `Verifier`, `Moderator`, `Admin` | `401`, `403`, `409` | Audit logged (`BR-028`) | `FEAT-ADMIN-001`–`006`, `FR-019`–`021`, `FR-031` |

---

## 3. Synthetic Sample Payload *(Fictional Data for Mock Contracts Only)*

```json
{
  "test": {
    "id": "test_fictional_001",
    "nameBn": "সম্পূর্ণ রক্ত পরীক্ষা (CBC)",
    "nameEn": "Complete Blood Count (CBC)",
    "method": "Automated Hematology Analyzer"
  },
  "offerings": [
    {
      "facilityId": "fac_fictional_diag_01",
      "facilityNameBn": "নমুনা ডায়াগনস্টিক সেন্টার (কাল্পনিক)",
      "price": { "amount": 400, "currency": "BDT", "unit": "per test" },
      "source": "Provider Rate Card",
      "lastVerifiedAt": "2026-12-01T10:00:00Z",
      "isStale": false
    }
  ]
}
```
