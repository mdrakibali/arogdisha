export type PharmacyArea = "sadar" | "pirganj" | "ranisankail" | "baliadangi"

export interface PharmacyProfile {
  readonly id: string
  readonly slug: string
  readonly name: string
  readonly areaKey: PharmacyArea
  readonly areaLabel: string
  readonly address: string
  readonly openingHours: string
  readonly phone?: string
  readonly contactDetail: string
  readonly licenseNo: string
  readonly licenseNote: string
  readonly hasPublishedHours: boolean
  readonly hasPublishedPhone: boolean
  readonly mapsUrl: string
  readonly sourceLabel: string
  readonly sourceUrl: string
  readonly freshnessNote: string
}

