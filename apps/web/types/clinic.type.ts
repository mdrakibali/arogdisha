export interface ClinicFilterOption {
  readonly id: string
  readonly label: string
}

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
  readonly hasPublishedPrice: boolean
  readonly isVerified: boolean
  readonly imageSrc: string
  readonly imageAlt: string
  readonly mapsUrl: string
}
