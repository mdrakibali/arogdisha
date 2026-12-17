import type { FilterOption } from "@/types/filter.type"

export type ClinicFilterOption = FilterOption

export interface ClinicAreaOption {
  readonly value: string
  readonly label: string
}

export interface ClinicSortOption {
  readonly value: "name" | "area"
  readonly label: string
}

export interface ClinicDirectoryItem {
  readonly id: string
  readonly name: string
  readonly area: string
  readonly areaKey: string
  readonly category: "diagnostic" | "clinic"
  readonly serviceKeys: readonly string[]
  readonly dghsCode: string | null
  readonly isSample: boolean
  readonly hasPublishedPrice: boolean
  readonly isVerified: boolean
  readonly imageSrc: string
  readonly imageAlt: string
  readonly mapsUrl: string | null
}

export interface ClinicTestPrice {
  readonly testName: string
  readonly method: string | null
  readonly priceBdt: number | null
  readonly unit: string | null
  readonly source: string | null
  readonly lastVerifiedAt: string | null
}
