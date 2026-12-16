# Preliminary Domain Model — Arogdisha

- **Document Status:** `PROVISIONAL — Conceptual Domain Model` (Phase 02)
- **Boundary Notice:** This is a technology-independent conceptual model for shared frontend contracts and mock APIs. Physical database tables, Drizzle schemas, SQL migrations, and indexes belong to **Phase 08**.

---

## 1. Shared Concept Design (Avoiding Duplication)

- **HealthcareFacility** serves as the shared parent concept for `Hospital`, `DiagnosticCenter`, and `Pharmacy`—sharing `id`, `facilityType`, `nameBn`, `nameEn`, `Location`, `OpeningHours`, `contactPhones`, `InformationSource`, `Verification`, and `PublicationStatus`. Subtypes add type-specific attributes (e.g., `Departments` for hospitals, `DiagnosticTestOfferings` for diagnostic centers).

---

## 2. Conceptual Entity Groups

| Domain Group | Key Entities | Ownership | Lifecycle / Visibility | Sensitivity | Business Rules & Features |
| --- | --- | --- | --- | --- | --- |
| **Identity** | `User`, `Role`, `Permission` | Admin / Auth | Active/Suspended; **Admin-only** | High (staff PII/auth) | `BR-026`–`BR-029`, `FEAT-ADMIN-001` |
| **Geography** | `Division`, `District`, `Upazila`, `Location` | Platform | Published; **Public** | Low | `NFR-024`, `FEAT-MAP-001`–`002` |
| **Facilities** | `HealthcareFacility`, `Hospital`, `Department`, `HealthcareService`, `ServiceLocation`, `OpeningHours` | Moderator / Admin | `DRAFT` → `PUBLISHED` → `ARCHIVED`; **Public when Published** | Low | `BR-001`–`BR-004`, `FEAT-HOSP-001`–`003` |
| **Doctors** | `Doctor`, `Specialization`, `ProfessionalRegistration`, `FacilityAffiliation`, `DoctorSchedule`, `ConsultationFee` | Moderator / Admin | `DRAFT` → `PUBLISHED` → `ARCHIVED`; **Public when Published** | Low–Medium (public professional info only) | `BR-014`–`BR-017`, `FEAT-DOC-001`–`003` |
| **Diagnostics** | `DiagnosticCenter`, `MedicalTest`, `TestCategory`, `DiagnosticTestOffering`, `TestPrice`, `PriceHistory` | Moderator / Admin | `TestPrice` snapshots archived in `PriceHistory`; **Public when Published** | Low | `BR-008`–`BR-013`, `FEAT-DIAG-001`–`003` |
| **Pharmacy & Medicine** | `Pharmacy`, `Medicine`, `GenericName`, `Brand`, `Manufacturer`, `MedicineStrength`, `DosageForm`, `PackSize`, `MedicinePrice` | Moderator / Admin | `PUBLISHED` (R1.5+ for Medicine); **Public** | Low | `BR-018`–`BR-020`, `FEAT-PHARM-001`–`003` |
| **Verification & Governance** | `InformationSource`, `Verification`, `Submission`, `CorrectionRequest`, `ModerationDecision`, `PublicationStatus`, `Feedback`, `AuditEvent` | Moderator / Admin | `PENDING` → `APPROVED` / `REJECTED` / `NEEDS_INFO`; **Restricted/Internal** | **High** (reporter/audit safety) | `BR-005`–`BR-007`, `BR-021`–`BR-029`, `FEAT-COMM-001`, `FEAT-ADMIN-003` |
| **Citizen Assistance** | `EmergencyContact`, `PublicHelpline`, `ComplaintChannel`, `PublicInformationGuide` | Moderator / Admin | `PUBLISHED`; **Public** | Low | `BR-001`, `FEAT-ASSIST-001`–`002` |

---

## 3. Conceptual ERD (`PROVISIONAL — Conceptual Domain Model`)

```mermaid
erDiagram
    Division ||--o{ District : contains
    District ||--o{ Upazila : contains
    Upazila ||--o{ Location : scopes
    HealthcareFacility }o--|| Location : located_at
    HealthcareFacility ||--o{ OpeningHours : has
    HealthcareFacility ||--o{ Department : "has (Hospital)"
    Department ||--o{ HealthcareService : offers
    HealthcareFacility ||--o{ FacilityAffiliation : hosts
    Doctor ||--o{ FacilityAffiliation : practices_at
    Doctor }o--o{ Specialization : has
    FacilityAffiliation ||--o{ DoctorSchedule : defines
    HealthcareFacility ||--o{ DiagnosticTestOffering : "offers (DiagnosticCenter)"
    MedicalTest }o--|| TestCategory : belongs_to
    DiagnosticTestOffering }o--|| MedicalTest : for_test
    DiagnosticTestOffering ||--o{ TestPrice : current_and_history
    Medicine }o--|| GenericName : has_generic
    Medicine }o--|| Manufacturer : made_by
    Medicine ||--o{ MedicinePrice : has_mrp_or_quote
    InformationSource ||--o{ Verification : supports
    CorrectionRequest }o--|| HealthcareFacility : targets
    CorrectionRequest ||--o| ModerationDecision : reviewed_by
    User ||--o{ ModerationDecision : decides
    User ||--o{ AuditEvent : triggers
```
