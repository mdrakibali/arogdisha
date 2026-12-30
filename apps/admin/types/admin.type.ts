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
  | "emergency"
  | "specialties"
  | "medical-tests"
  | "test-prices"
  | "submissions"
  | "reviews"
  | "community"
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
  pending?: boolean
  error?: string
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
}

export type ChamberFacilityOption = {
  readonly id: string
  readonly name: string
  readonly upazila: string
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
  photoFileId?: string | null
}

export type AdminBottomTabIconId =
  "overview" | "submissions" | "verification" | "reviews"

export type AdminBottomTab = Readonly<{
  id: AdminBottomTabIconId
  label: string
  href: string
}>
