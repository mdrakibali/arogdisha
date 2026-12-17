# Data Source Catalog — Arogdisha

- **Document Status:** Draft (Phase 01 — Milestone A)
- **Scope Note:** Catalogs candidate data sources without designing database schemas or building scraping systems.

---

## 1. Source Status Legend

- `VERIFIED` — Publicly accessible portal/registry confirmed in Phase 01 desk research.
- `POTENTIAL` — Publicly observable or voluntarily obtainable via field research/community curation.
- `DEPENDENT_ON_COOPERATION` — Requires voluntary participation or formal permission from facility operators/authorities.
- `UNAVAILABLE` — No open, structured public feed identified.

---

## 2. Candidate Data Sources (`DS-001` – `DS-014`)

| Source ID | Data Category | Source Owner | Access Method | Public Availability | Collection Permissions | Licensing Considerations | Reliability | Expected Freshness | Verification Method | Collection Cost | Maintenance Role | Privacy Considerations | Operational Limitations | Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `DS-001` | **Hospitals** | DGHS (`facilityregistry.dghs.gov.bd`) | Public web lookup + manual curation | Yes | Public government portal | Verify govt open-data terms | High (official registry) | Quarterly / Annual | Cross-check against DGHS ID (`10001687`) | Low (manual) | Data Moderator | No patient data | Administrative metadata only | `VERIFIED` |
| `DS-002` | **Hospital Departments** | Thakurgaon 250-bed General Hospital (public signage) | On-site public observation | Publicly posted on premises | Non-intrusive public observation; ask permission if photographing | N/A (factual facility info) | Medium–High | Semi-annual | Physical observation + staff confirmation | Low (field visit) | Volunteer / Moderator | Do not photograph patients/staff | Room numbers/floors may shift | `POTENTIAL` |
| `DS-003` | **Healthcare Services** | Public hospital boards & DGHS docs | Public notice boards / manual curation | Partial | Publicly posted info only | Factual service info | Medium | Semi-annual | Field check + periodic review | Low | Moderator | No clinical records | Equipment uptime fluctuates | `POTENTIAL` |
| `DS-004` | **Doctor Schedules** | Hospital OPD rosters & private chambers | Public notice boards + voluntary chamber sharing | Partial | Voluntary confirmation or public board | Factual schedule data | Low–Medium (changes often) | Weekly / Monthly | Phone/field verification + timestamp | Medium (ongoing effort) | Volunteer / Moderator | No personal phone numbers of doctors unless public clinic line | Same-day leave cannot be guaranteed | `DEPENDENT_ON_COOPERATION` |
| `DS-005` | **Diagnostic Centers** | DGHS Registry + local centers | DGHS registered list + field mapping | Partial | Public registry + field observation | Factual directory info | Medium–High | Quarterly | DGHS registration check + physical visit | Low–Medium | Volunteer / Moderator | Avoid unverified quality claims | Unregistered centers require careful policy | `VERIFIED` (registry) / `POTENTIAL` (local) |
| `DS-006` | **Diagnostic Test Catalogs** | Diagnostic centers | Voluntary rate cards / public reception boards | Partial | Operator permission | Provider-supplied factual list | Medium | Quarterly | Center confirmation | Medium | Moderator / Provider | None | Test naming varies across labs | `DEPENDENT_ON_COOPERATION` |
| `DS-007` | **Diagnostic Prices** | Public hospital fee charts & private centers | Public fee boards + voluntary center rate cards | Partial | Operator permission for private centers | Factual pricing; legal review advised | Medium (subject to change) | Monthly / Quarterly | Photo/copy of rate chart + date stamp | Medium–High | Moderator | Risk of commercial disputes | Discounts/packages vary | `DEPENDENT_ON_COOPERATION` |
| `DS-008` | **Pharmacies** | Local pharmacies & DGDA/OSM | Field mapping + OSM + voluntary submission | Partial | Field observation / operator confirmation | OSM ODbL if OSM-derived | Medium | Quarterly | Physical check + hours confirmation | Low–Medium | Volunteer / Moderator | No customer data | Night-hour accuracy varies | `POTENTIAL` |
| `DS-009` | **Medicine Information** | DGDA (`dgda.gov.bd`) & public drug references | Official DGDA portal lookup | Yes | Public regulatory portal | Verify DGDA / third-party terms (do not scrape MedEx without permission) | High (DGDA) | Monthly / On circular | Match against DGDA registered list | Low–Medium | Moderator | No prescription data | Must not give clinical advice | `VERIFIED` |
| `DS-010` | **Medicine Prices (MRP)** | DGDA (`dgda.gov.bd`) | Official DGDA price lists & amendments | Yes | Public regulatory data | Official govt public info | High | On DGDA amendment | Cross-check DGDA circulars | Low | Moderator | None | Retail discounts/stock not tracked | `VERIFIED` |
| `DS-011` | **Emergency Contacts** | DGHS (`16263`), `999`, local hospital/ambulance | Official portals + field verification | Yes (national) / Partial (local) | Public service numbers | Public safety info | High (16263/999) / Medium (local) | Monthly | Test/confirm active status | Low | Moderator | Do not list private personal numbers | Local ambulance availability changes | `VERIFIED` (national) / `POTENTIAL` (local) |
| `DS-012` | **Geographic Coordinates** | OpenStreetMap (OSM) & field GPS | OSM data + MapLibre | Yes | OpenStreetMap open data | **ODbL** attribution required | Medium–High | Quarterly | Visual map & field pin check | Low | Volunteer / Moderator | No user location history stored | Rural POIs may be incomplete in OSM | `VERIFIED` |
| `DS-013` | **Public Complaint Mechanisms** | DGHS (`16263`) & Cabinet Division GRS (`grs.gov.bd`) | Public portal links & instructions | Yes | Public government service | Official govt portals | High | Semi-annual | Link & helpline verification | Low | Moderator | Never collect user GRS tracking IDs | Resolution handled by govt, not Arogdisha | `VERIFIED` |
| `DS-014` | **Community Submissions** | Arogdisha users & volunteers | In-app/web structured submission forms | User-generated | Explicit submission consent | Platform-owned / CC or internal | Variable (untrusted until reviewed) | Continuous | **Mandatory human moderation** | Moderate (moderator time) | Moderator / Admin | Strip accidental PII; protect reporter identity | Spam, bias, or unverified allegations | `POTENTIAL` |

---

## 3. Independence Analysis (Operating Without Internal Hospital Systems)

**Conclusion:** Arogdisha **can** operate its core pilot independently without access to internal hospital IT systems (EHR, HMS, or internal rosters) by combining:
1. Official public registries (`DGHS Facility Registry`, `DGDA`, `16263`, `GRS`).
2. OpenStreetMap geospatial data.
3. Non-intrusive public observation of hospital signage/counters.
4. Voluntary provider rate cards and human-moderated community updates.

**Trade-off:** Without formal hospital cooperation, Arogdisha **cannot** guarantee real-time doctor absences, live queue lengths, or medicine/bed stock—and must display explicit "Last Verified" timestamps and disclaimers to manage user expectations honestly.

---

## 4. Preliminary Information Governance Principles

1. **Source Attribution:** Every facility, service, and price record must record its source category (e.g., `DGHS Registry`, `Provider Rate Card`, `Field Observation`, `Community Submission`).
2. **Verification Dates:** All public records must display `last_verified_at` in plain Bengali.
3. **Expiration Policies:** Time-sensitive records (doctor schedules, diagnostic prices) automatically enter a "Needs Re-verification" queue after a defined staleness window (to be set in Phase 02).
4. **Correction Mechanisms:** Every record must provide a low-friction "Report incorrect info" entry point.
5. **Human Moderation Gate:** No community submission is published automatically without moderator approval.
6. **Auditability & Provenance:** Retain internal change logs (who verified, when, and based on what evidence type) without exposing contributor PII publicly.
