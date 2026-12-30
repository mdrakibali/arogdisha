# Arogdisha Entity-Relationship Diagram (31 MVP Tables + Better Auth `jwks`)

- **Status:** `LOCKED — Phase 04 Reconciled`
- **MVP Table Count:** **31 MVP tables plus `jwks` (32 in code)** (`medicines`/`medicine_prices` deferred to `R1.5`; `complaints` removed).

```mermaid
erDiagram
    users ||--o{ sessions : has
    users ||--o{ accounts : links
    users ||--o{ role_delegations : receives
    upazilas ||--o{ role_delegations : scopes
    upazilas ||--o{ locations : contains
    information_sources ||--o{ healthcare_facilities : verifies
    information_sources ||--o{ hospital_fees : verifies
    information_sources ||--o{ blood_bank_services : verifies
    information_sources ||--o{ ambulance_services : verifies
    information_sources ||--o{ doctor_chambers : verifies
    information_sources ||--o{ test_prices : verifies
    information_sources ||--o{ emergency_contacts : verifies

    files ||--o{ healthcare_facilities : illustrates
    files ||--o{ doctors : portraits
    files ||--o{ hospital_visitor_steps : guides

    healthcare_facilities }o--|| upazilas : located_in
    healthcare_facilities }o--o| locations : has_geo
    healthcare_facilities ||--o{ hospital_departments : "has (hospital)"
    healthcare_facilities ||--o{ hospital_fees : "has (hospital)"
    healthcare_facilities ||--o{ hospital_visitor_steps : "has (hospital)"
    healthcare_facilities ||--o{ facility_services : offers
    healthcare_facilities ||--o{ blood_bank_services : "offers (blood_bank)"
    healthcare_facilities ||--o{ doctor_chambers : hosts

    doctors ||--o{ doctor_specialties : categorized_by
    specialties ||--o{ doctor_specialties : groups
    doctors ||--o{ doctor_chambers : practices_at
    doctor_chambers ||--o{ doctor_chamber_slots : scheduled_on
    doctor_chambers ||--o{ doctor_chamber_exceptions : overrides
    doctor_chambers }o--|| upazilas : located_in
    doctor_chambers }o--o| locations : has_geo

    medical_tests ||--o{ test_prices : priced_at
    healthcare_facilities ||--o{ test_prices : "quotes (hospital/clinic)"
    test_prices ||--o{ test_price_history : archives

    ambulance_services }o--|| upazilas : serves
    ambulance_services }o--o| locations : has_geo
    emergency_contacts }o--o| upazilas : scopes

    users ||--o{ contributions : submits
    contributions ||--o| staged_revisions : proposes
    contributions ||--o{ contribution_votes : confirmed_by
    users ||--o{ contribution_votes : casts
    users ||--o{ reviews : writes
    users ||--o{ moderation_decisions : decides
    users ||--o{ audit_events : triggers
    users ||--o{ files : uploads

    users ||--o| blood_donors : volunteers
    blood_donors ||--o{ donor_contact_views : opened_by
    users ||--o{ community_posts : writes
    community_posts ||--o{ post_comments : has
    community_posts ||--o{ post_helpful_marks : marked_by
    users ||--o{ community_reports : files
    users ||--o{ notifications : receives
    users ||--o{ saved_items : saves
```
