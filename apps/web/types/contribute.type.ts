export type ContributeCategoryId =
  | "doctor"
  | "clinic"
  | "blood-bank"
  | "pharmacy"
  | "ambulance"
  | "correction"

export interface ContributeCategoryItem {
  readonly id: ContributeCategoryId
  readonly title: string
  readonly description: string
  readonly href: string
}

export interface SelectOption {
  readonly value: string
  readonly label: string
}

export interface DoctorChamberDraft {
  readonly id: string
  readonly facilityId: string
  readonly weekdays: readonly string[]
  readonly startTime: string
  readonly endTime: string
  readonly serialPhone: string
  readonly visitFee: string
  readonly effectiveNote: string
}

export interface ServiceFeeDraft {
  readonly id: string
  readonly serviceName: string
  readonly publishedFee: string
  readonly unitOrType: string
  readonly effectiveNote: string
}

