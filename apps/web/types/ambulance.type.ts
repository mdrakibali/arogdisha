export interface AmbulanceAreaOption {
  readonly value: string
  readonly label: string
}

export interface AmbulanceFilterOption {
  readonly id: string
  readonly label: string
}

export interface AmbulanceDetailProfile {
  readonly id: string
  readonly slug: string
  readonly name: string
  readonly detailTitle: string
  readonly area: string
  readonly areaKey: string
  readonly contactSummary: string
  readonly phone?: string
  readonly serviceAreaNote: string
  readonly contactDetail: string
  readonly vehicleType: string
  readonly publishedFare: string
  readonly hasContact: boolean
  readonly hasFare: boolean
  readonly hasVehicleType: boolean
  readonly mapsUrl: string
  readonly sourceLabel: string
  readonly sourceUrl: string
}

