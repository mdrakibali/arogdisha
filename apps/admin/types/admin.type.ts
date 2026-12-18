import type { ManagedUserAccountType } from "@arogdisha/contracts"

export type AdminRecordStatus =
  | "needs-verification"
  | "registry-matched"
  | "verified"
  | "pending"
  | "private"
  | "approved"
  | "rejected"

export type AdminNavIconId =
  | "overview"
  | "hospitals"
  | "doctors"
  | "clinics"
  | "blood-banks"
  | "pharmacies-ambulances"
  | "specialties"
  | "medical-tests"
  | "test-prices"
  | "submissions"
  | "reviews"
  | "verification"
  | "audit-log"
  | "contributors"

export interface AdminNavItem {
  readonly id: AdminNavIconId
  readonly label: string
  readonly href: string
}

export interface AdminNavGroup {
  readonly id: string
  readonly label?: string
  readonly items: readonly AdminNavItem[]
}

export interface AdminKpiItem {
  readonly id: string
  readonly label: string
  readonly value: string
  readonly caption: string
}

export interface AdminDirectoryRow {
  readonly id: string
  readonly name: string
  readonly area: string
  readonly areaKey: string
  readonly codeOrMeta: string
  readonly status: AdminRecordStatus
  readonly statusLabel: string
  readonly editHref: string
}

export interface AdminDoctorRow {
  readonly id: string
  readonly slug: string
  readonly name: string
  readonly specialty: string
  readonly chambersLabel: string
  readonly areaKey: string
  readonly status: AdminRecordStatus
  readonly statusLabel: string
}

export interface AdminChamberDraft {
  readonly id: string
  readonly label: string
  readonly isPrimary: boolean
  readonly facilityName: string
  readonly days: string
  readonly startTime: string
  readonly endTime: string
  readonly feeAndPhone: string
  readonly sourceAndDate: string
}

export interface AdminDoctorEditorData {
  readonly slug: string
  readonly fullName: string
  readonly bmdcRegistration: string
  readonly specialty: string
  readonly qualifications: string
  readonly workplace: string
  readonly sourceUrl: string
  readonly chambers: readonly AdminChamberDraft[]
}

export interface AdminReviewRow {
  readonly id: string
  readonly title: string
  readonly entityCategory: "doctor" | "clinic" | "blood-bank" | "hospital"
  readonly entityType: string
  readonly targetName: string
  readonly targetWebUrl: string
  readonly ratingLabel: string
  readonly areaKey: string
  readonly status: AdminRecordStatus
  readonly statusLabel: string
}

export interface AdminReviewDetail {
  readonly id: string
  readonly title: string
  readonly notice: string
  readonly status: AdminRecordStatus
  readonly statusLabel: string
  readonly ratingLabel: string
  readonly entityType: string
  readonly targetName: string
  readonly targetWebUrl: string
  readonly rawComment: string
  readonly redactedText: string
  readonly entityAndChamber: string
}

export interface AdminAuditLogRow {
  readonly id: string
  readonly eventLabel: string
  readonly recordCode: string
  readonly actorRole: string
  readonly areaKey: string
  readonly status: AdminRecordStatus
  readonly statusLabel: string
  readonly href: string
}

export interface AdminSubmissionRow {
  readonly id: string
  readonly title: string
  readonly kindLabel: string
  readonly changeSummary: string
  readonly areaKey: string
  readonly status: AdminRecordStatus
  readonly statusLabel: string
}

export type AdminDrawerField = {
  readonly label: string
  readonly value: string
}

export type AdminDrawerDetail = {
  readonly id: string
  readonly title: string
  readonly subtitle: string
  readonly status: AdminRecordStatus
  readonly statusLabel: string
  readonly editHref: string
  readonly fields: readonly AdminDrawerField[]
}

export type AdminRecordDrawerProps = {
  readonly record: AdminDrawerDetail | null
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
  readonly onRequestArchive: (record: AdminDrawerDetail) => void
}

export type AdminArchiveDialogProps = {
  readonly open: boolean
  readonly targetName: string | null
  readonly onOpenChange: (open: boolean) => void
  readonly onConfirm: (reason: string) => void
}

export type AdminTestPriceInitialData = {
  readonly testName: string
  readonly facilityName: string
  readonly areaKey: string
  readonly priceBdt: string
  readonly effectiveDate: string
  readonly sourceNote: string
}

export type AdminTestPriceFormProps = {
  readonly title: string
  readonly description: string
  readonly initialData?: AdminTestPriceInitialData
}

export type ServicePriceRow = {
  readonly id: string
  readonly name: string
  readonly fee: string
}

export type ManagedUserAccountStatus = "active" | "suspended" | "blocked"

export type ManagedUserRecord = {
  readonly id: string
  readonly name: string
  readonly email: string
  readonly accountType: ManagedUserAccountType
  readonly area: string
  readonly contributionsCount: number
  readonly accountStatus: ManagedUserAccountStatus
}

export type UserDetailDrawerProps = {
  readonly user: ManagedUserRecord | null
  readonly statusLabel: string
  readonly statusClassName: string
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
  readonly onStatusAction: (
    user: ManagedUserRecord,
    nextStatus: ManagedUserAccountStatus,
  ) => void
}

export type ContributorUserCardProps = {
  readonly user: ManagedUserRecord
  readonly onViewDetails: (user: ManagedUserRecord) => void
  readonly onStatusAction: (
    user: ManagedUserRecord,
    nextStatus: ManagedUserAccountStatus,
  ) => void
}

export type DoctorChamberEditorCardProps = {
  readonly chamber: AdminChamberDraft
  readonly index: number
  readonly canRemove: boolean
  readonly onRemove: (id: string) => void
}

export type DoctorEditorClientProps = {
  readonly initialData?: AdminDoctorEditorData
}

export type SpecialtyIconKey =
  | "stethoscope"
  | "heart-pulse"
  | "baby"
  | "bone"
  | "brain"
  | "eye"
  | "activity"
  | "pill"

export type CatalogItemFormProps = {
  readonly kind: "specialty" | "medical-test"
  readonly backHref: string
  readonly backLabel: string
  readonly title: string
  readonly description: string
  readonly initialValues?: {
    readonly name: string
    readonly slug: string
    readonly category?: string
    readonly shortName?: string
    readonly iconName?: SpecialtyIconKey
    readonly description?: string
  }
}

export type HospitalDepartmentDraft = {
  id: string
  name: string
  floorOrBuilding: string
  opdHours: string
}

export type HospitalVisitorStepDraft = {
  id: string
  stepNumber: string
  title: string
  description: string
}
