# Stakeholder Analysis — Arogdisha

- **Document Status:** Draft (Phase 01 — Discovery Foundation)
- **Partnership Status Note:** All external stakeholders listed below are **proposed stakeholders** for discovery and future engagement. **No confirmed institutional partnerships exist in Phase 01.**

---

## 1. Stakeholder Registry & Analysis

| Stakeholder | Status | Needs & Interests | Influence | Potential Contributions | Potential Concerns | Info Access & Privacy Risks | Required Engagement |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Patients** | Proposed | Clear hospital navigation, accurate schedules, fair diagnostic/medicine prices | High (adoption) | Real pain-point feedback, correction flags | Confusion, distrust if data is wrong, privacy fear | Must never expose medical records or NIDs | Field interviews (anonymized), usability testing |
| **Caregivers & Hospital Visitors** | Proposed | Fast wayfinding, emergency contacts, clear cost expectations | High (primary operators for elderly/ill) | Practical workflow insights, community corrections | Time pressure, stress during visits | Same as patients; avoid collecting personal phone/NID | Field interviews away from emergency areas |
| **Rural & Elderly Citizens** | Proposed | Plain Bengali, large text, offline access, low-cost clarity | Medium–High | Accessibility feedback | Digital exclusion, APK sideloading hesitation | Low literacy increases accidental data-sharing risk | Caregiver-inclusive discovery & accessible design |
| **Nurses & Healthcare Workers** | Proposed | Reduced repetitive directional queries from confused patients | Medium | Accurate insight into common patient bottlenecks | Extra workload, fear of blame | Must not ask for internal patient records | Voluntary off-duty/non-disruptive interviews |
| **Doctors** | Proposed | Accurate chamber/OPD info, reduced patient confusion | Medium–High | Schedule verification (voluntary) | Outdated schedule blame, unverified complaints | Must protect from defamatory/unverified claims | Respectful verification; no public complaint naming |
| **Hospital Administration (Thakurgaon 250-bed)** | Proposed | Orderly patient flow, accurate public representation | High | Authoritative department/OPD schedules (if cooperative) | Reputational risk, unauthorized data claims | Must clearly state non-official status; no scraping | Formal, transparent communication if/when approached |
| **Diagnostic Centers** | Proposed | Accurate listing of tests, hours, and location | Medium | Voluntary rate cards and test catalogs | Price comparison pressure, unfair competitor reviews | Risk of commercial manipulation; verify rates | Transparent verification policy; neutral listing |
| **Pharmacies** | Proposed | Accurate location, hours, and verified visibility | Medium | Opening hours, location verification | Misrepresentation of stock/prices | Avoid unverified stock promises | Field verification and correction channel |
| **Community Volunteers** | Proposed | Helping local citizens navigate healthcare safely | Medium | Ground-truth updates, price/hour checks | Personal retaliation if reporting brokers | Protect contributor identities from public exposure | Clear guidelines, anonymous/protected attribution |
| **Data Moderators & Product Admins** | Internal (Planned) | Clear verification rules, manageable queue volume | High (operational) | Reviewing corrections, maintaining data trust | Burnout, legal liability, ambiguous reports | RBAC, audit logs, strict PII handling | Admin portal tools & moderation SOPs |
| **Government Regulators (DGHS, DGDA, MoHFW)** | External Reference | Compliance with health & drug regulations | High (regulatory) | Public datasets (Facility Registry, DGDA MRP) | Misinformation, impersonation of govt apps | Strict non-official disclaimer & legal review | Use public official data with attribution; legal review |

---

## 2. Influence–Interest Matrix

```text
High Influence  │  Hospital Administration      │  Patients & Caregivers
                │  Govt Regulators (DGHS/DGDA)  │  Data Moderators & Admins
                │  Doctors                      │
────────────────┼───────────────────────────────┼──────────────────────────────
Low Influence   │  Diagnostic Centers           │  Rural & Elderly Citizens
                │  Pharmacies                   │  Community Volunteers
                │                               │  Nurses & Healthcare Workers
                └───────────────────────────────┴──────────────────────────────
                         Low/Medium Interest             High Interest
```

---

## 3. Engagement Principles

1. **Independence First:** Arogdisha's core discovery and MVP must remain viable using public data and human-verified field observations even without formal hospital system integration.
2. **Non-Disruption:** Never disrupt clinical care, emergency rooms, or hospital administration during discovery.
3. **Zero Retaliation Risk:** Protect community volunteers, nurses, and patients from retaliation by keeping internal reporter identities confidential and never publishing unverified personal allegations.
