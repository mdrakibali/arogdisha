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
  | "doctors"
  | "clinics"
  | "blood-banks"
  | "pharmacies-ambulances"
  | "test-prices"
  | "submissions"
  | "reviews"
  | "complaints"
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
