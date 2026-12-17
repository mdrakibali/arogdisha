export type ComplaintFacilityType =
  | "hospital"
  | "clinic"
  | "blood-bank"
  | "pharmacy"
  | "ambulance"
  | "other"

export type ComplaintTopicType =
  | "broker-harassment"
  | "overcharging"
  | "waiting-time"
  | "service-behavior"
  | "data-mismatch"
  | "other"

export interface PublicComplaintItem {
  readonly id: string
  readonly topicType: ComplaintTopicType
  readonly topicLabel: string
  readonly facilityType: ComplaintFacilityType
  readonly facilityLabel: string
  readonly facilityName: string
  readonly facilityHref: string
  readonly imageSrc: string
  readonly imageAlt: string
  readonly summary: string
  readonly fullDescription: string
  readonly moderationNote: string
  readonly dateLabel: string
  readonly orderIndex: number
}

export interface ComplaintSelectOption {
  readonly value: string
  readonly label: string
}

