export interface HospitalRegistryFact {
  readonly id: string
  readonly label: string
  readonly value: string
}

export interface HospitalSectionNavItem {
  readonly id: string
  readonly label: string
  readonly href: string
}

export interface HospitalQuickHelpItem {
  readonly id: string
  readonly label: string
  readonly href: string
}

export interface HospitalFeeRow {
  readonly id: string
  readonly service: string
  readonly publishedFee: string
  readonly counterLocation: string
  readonly status: string
}

export interface HospitalVisitorStep {
  readonly stepNumber: string
  readonly title: string
  readonly description: string
}

export interface HospitalBuildingField {
  readonly id: string
  readonly label: string
  readonly value: string
}

export interface HospitalContactField {
  readonly id: string
  readonly label: string
  readonly value: string
  readonly href?: string
}

export interface HospitalExperienceTopic {
  readonly id: string
  readonly title: string
  readonly description: string
  readonly href: string
}

export interface HospitalProfileData {
  readonly badge: string
  readonly name: string
  readonly location: string
  readonly provenanceLabel: string
  readonly imageSrc: string
  readonly imageAlt: string
  readonly imageCaption: string
  readonly freshnessTitle: string
  readonly freshnessBody: string
  readonly mapsUrl: string
  readonly guideHref: string
  readonly overviewDescription: string
  readonly registryEmail: string
  readonly regulatoryBody: string
  readonly registrySourceFooter: string
  readonly emergencyNumberLabel: string
  readonly sourceRegistryName: string
  readonly sourceRegistryUrl: string
  readonly sourceDisclosureNote: string
  readonly registryFacts: readonly HospitalRegistryFact[]
  readonly sectionNavItems: readonly HospitalSectionNavItem[]
  readonly quickHelpItems: readonly HospitalQuickHelpItem[]
  readonly feeRows: readonly HospitalFeeRow[]
  readonly visitorSteps: readonly HospitalVisitorStep[]
  readonly buildingFields: readonly HospitalBuildingField[]
  readonly contactFields: readonly HospitalContactField[]
  readonly experienceTopics: readonly HospitalExperienceTopic[]
}
