import type { PublishedReviewItem } from "@/types/review.type"

export type BloodBankFacilityType = "transfusion-center" | "blood-bank"

export interface BloodBankAreaOption {
  readonly value: string
  readonly label: string
}

export interface BloodBankFilterOption {
  readonly id: string
  readonly label: string
}

export interface BloodBankDirectoryItem {
  readonly id: string
  readonly slug: string
  readonly name: string
  readonly area: string
  readonly areaKey: string
  readonly facilityType: BloodBankFacilityType
  readonly dghsCode: string
  readonly ratingText: string
  readonly mapsUrl: string
}

export interface BloodBankServiceFeeItem {
  readonly id: string
  readonly serviceName: string
  readonly publishedFee: string
  readonly sourceAndVerification: string
}

export interface BloodBankDetailProfile extends BloodBankDirectoryItem {
  readonly address: string
  readonly contactInfo: string
  readonly serviceHours: string
  readonly registrationNote: string
  readonly services: readonly BloodBankServiceFeeItem[]
  readonly termsAndConditions: readonly string[]
  readonly sourceUrl: string
  readonly approvedReviews: readonly PublishedReviewItem[]
}
