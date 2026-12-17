# Preliminary Domain Model — Arogdisha

- **Document Status:** `PROVISIONAL — Conceptual Domain Model` (Phase 02)
- **Boundary Notice:** This is a technology-independent conceptual model for shared frontend contracts and mock APIs. Physical database tables, Drizzle schemas, SQL migrations, and indexes belong to **Phase 08**.

---

## 1. Shared Concept Design (Avoiding Duplication)

- **HealthcareFacility** serves as the shared parent concept for `Hospital`, `ClinicDiagnostic` (Clinics & Diagnostic Centers), `BloodBank`, and `Pharmacy`—sharing `id`, `facilityType`, `nameBn`, `nameEn`, `Location` (Thakurgaon upazila + external Google Maps link), `OpeningHours`, `contactPhones`, `InformationSource`, `Verification`, and `PublicationStatus`. Subtypes add type-specific attributes (e.g., `Departments` for hospitals, `FacilityService` + `DiagnosticTestOffering` for clinics/diagnostics, `TransfusionService` + `ServiceFee` for blood banks—explicitly **no blood sales**). `AmbulanceService` models ambulance directory entries with contact numbers and coverage area.

---

## 2. Conceptual Entity Groups

| Domain Group | Key Entities | Ownership | Lifecycle / Visibility | Sensitivity | Business Rules & Features |
| --- | --- | --- | --- | --- | --- |
| **Identity & Delegation** | `User` (Google OAuth), `Role`, `Permission`, `DelegatedScope` (category/upazila) | Admin / Auth | Active/Suspended; Role-scoped | High (account PII/auth) | `BR-026`–`BR-029`, `FEAT-ADMIN-001`, `FEAT-ADMIN-006` |
| **Geography** | `Division`, `District` (Thakurgaon initial), `Upazila`, `Location` (address + external Google Maps URL) | Platform | Published; **Public** | Low | `BR-037`, `NFR-024`, `FEAT-MAP-002` |
| **Facilities & Services** | `HealthcareFacility`, `Hospital`, `Department`, `ClinicDiagnostic`, `FacilityService`, `BloodBank`, `TransfusionService`, `AmbulanceService`, `OpeningHours` | Moderator / Admin | `DRAFT` → `PUBLISHED` → `ARCHIVED`; **Public when Published** (live record preserved during pending edits) | Low | `BR-001`–`BR-004`, `BR-030`, `BR-033`, `FEAT-HOSP-*`, `FEAT-BLOOD-001`, `FEAT-AMB-001` |
| **Doctors & Chambers** | `Doctor`, `ControlledSpecialty`, `ProfessionalRegistration`, `DoctorChamber` (independent weekly days, time slots, fees, contacts, source, verification history) | Moderator / Admin | `DRAFT` → `PUBLISHED` → `ARCHIVED`; **Public when Published** | Low–Medium (public professional info only) | `BR-014`–`BR-017`, `BR-031`, `FEAT-DOC-001`–`003` |
| **Diagnostics** | `MedicalTest`, `TestCategory`, `DiagnosticTestOffering`, `TestPrice`, `PriceHistory` | Moderator / Admin | `TestPrice` snapshots archived in `PriceHistory`; **Public when Published** | Low | `BR-008`–`BR-013`, `FEAT-DIAG-001`–`003` |
| **Pharmacy & Medicine** | `Pharmacy`, `Medicine`, `GenericName`, `Brand`, `Manufacturer`, `MedicineStrength`, `DosageForm`, `PackSize`, `MedicinePrice` | Moderator / Admin | `PUBLISHED` (R1.5+ for Medicine); **Public** | Low | `BR-018`–`BR-020`, `FEAT-PHARM-001`–`003` |
| **Contributions, Reviews & Complaints** | `Contribution` (6 categories: `doctor`, `clinic/diagnostic`, `blood_bank`, `pharmacy`, `ambulance`, `corrections`), `StagedRevision`, `Review` (doctor/clinic/blood bank), `RatingAggregate` (approved-only), `Complaint` (separate restricted queue), `ModerationDecision`, `AuditEvent` | Contributor / Moderator / Admin | `DRAFT` → `PENDING` → `NEEDS_REVISION` / `APPROVED` / `REJECTED` / `WITHDRAWN`; Reviews `PENDING` → `APPROVED` / `REJECTED`; Complaints **Restricted/Internal** | **High** (reporter/audit safety) | `BR-005`–`BR-007`, `BR-021`–`BR-025`, `BR-032`–`BR-036`, `FEAT-COMM-*`, `FEAT-REV-001`, `FEAT-ADMIN-003`, `FEAT-ADMIN-006` |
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
    Doctor ||--o{ DoctorChamber : practices_at
    Doctor }o--o{ ControlledSpecialty : categorized_by
    DoctorChamber ||--o{ Verification : verified_with
    HealthcareFacility ||--o{ DiagnosticTestOffering : "offers (ClinicDiagnostic)"
    HealthcareFacility ||--o{ TransfusionService : "offers (BloodBank, fees only)"
    MedicalTest }o--|| TestCategory : belongs_to
    DiagnosticTestOffering }o--|| MedicalTest : for_test
    DiagnosticTestOffering ||--o{ TestPrice : current_and_history
    Medicine }o--|| GenericName : has_generic
    Medicine }o--|| Manufacturer : made_by
    Medicine ||--o{ MedicinePrice : has_mrp_or_quote
    InformationSource ||--o{ Verification : supports
    User ||--o{ Contribution : submits
    Contribution ||--o| StagedRevision : proposes
    Contribution ||--o| ModerationDecision : reviewed_by
    User ||--o{ Review : writes
    User ||--o{ Complaint : files
    User ||--o{ ModerationDecision : decides
    User ||--o{ AuditEvent : triggers
```
