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
- **Money & Coordinates:** `{ amount: number | null, currency: "BDT", unit: string }` and `{ lat: number, lng: number }`.
- **Public vs. Restricted Fields:** Public responses strictly exclude `PENDING` submissions, internal moderator notes, and contributor PII.

---

## 2. Conceptual Operations Matrix

| Operation | Consumer | Input / Filters / Sort / Pagination | Expected Output | Auth / RBAC | Error Cases | Freshness & Privacy | Feature / FR |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **List / Search Hospitals** | Web, Android | `district`, `upazila`, `q`, `page`, `limit`; sort by name/distance | Paginated published hospital summaries + verification metadata | Public (`Guest`) | `400` invalid query | Published only; no PII | `FEAT-HOSP-001`, `FR-001` |
| **Get Hospital Details & Guide** | Web, Android | `facilityId` | Profile, departments, OPD hours, wayfinding steps, official fees | Public (`Guest`) | `404` not found | Explicit `null` for missing sections | `FEAT-HOSP-002`, `FR-002` |
| **List / Filter Doctors** | Web, Android | `specialty`, `facilityId`, `q`, pagination | Doctor summaries + affiliations | Public (`Guest`) | `400` invalid filter | Published only | `FEAT-DOC-001`, `FR-004` |
| **Get Doctor Details & Schedules** | Web, Android | `doctorId` | Profile + schedules with `lastVerifiedAt` & disclaimer | Public (`Guest`) | `404` not found | `isStale` flag if expired | `FEAT-DOC-002`, `FR-005` |
| **List Diagnostic Centers & Tests** | Web, Android | `q`, `category`, `upazila`, pagination | Centers or standardized `MedicalTest` catalog | Public (`Guest`) | `400` invalid query | Published only | `FEAT-DIAG-001`–`002`, `FR-007`–`008` |
| **Compare Diagnostic Test Prices** | Web, Android | `testId`, `district`; sort by `price_asc` / `distance` / `name` | Equivalent offerings with `amount`, `unit`, `source`, `lastVerifiedAt` | Public (`Guest`) | `404` test not found | `amount: null` if unavailable; neutral sort | `FEAT-DIAG-003`, `FR-009` |
| **List Pharmacies & Medicines (R1.5)** | Web, Android | `q`, `openNow`, `upazila`, pagination | Pharmacy list (R1.0) + DGDA medicine MRP (R1.5) | Public (`Guest`) | `400` invalid filter | Separate MRP vs. reported price | `FEAT-PHARM-001`–`002`, `FR-010`–`011` |
| **Nearby Location Discovery** | Web, Android | `lat`, `lng`, `radiusKm`, `type` (optional GPS) | Facilities sorted by distance | Public (`Guest`) | `400` invalid coords | Do **not** persist user GPS | `FEAT-MAP-002`, `FR-012` |
| **Global Search** | Web, Android | `q` (BN/EN), `limit` | Grouped results (hospitals, doctors, tests, pharmacies) | Public (`Guest`) | `400` empty query | Published only | `FEAT-SEARCH-001`, `FR-013` |
| **Get Emergency Contacts & Guides** | Web, Android | `district` | `16263`, `999`, local verified numbers, GRS guides | Public (`Guest`) | `500` fallback to local | Always cacheable offline | `FEAT-ASSIST-001`–`002`, `FR-014`–`015` |
| **Submit Correction Request** | Web, Android | `targetType`, `targetId`, `field`, `proposedValue`, `note`, `turnstileToken` | `{ submissionId, status: "PENDING" }` | Public + Turnstile | `400` validation, `429` rate limit | Strip/reject PII; never auto-publish | `FEAT-COMM-001`, `FR-016`–`017` |
| **Admin Auth & Moderation Queue** | Admin Portal | Credentials / `status=PENDING`, `page` | Session + pending submissions + audit trail | `Moderator`, `Admin`, `SuperAdmin` | `401`, `403`, `409` conflict | Audit logged (`BR-028`) | `FEAT-ADMIN-001`–`003`, `FR-019`–`021` |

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
