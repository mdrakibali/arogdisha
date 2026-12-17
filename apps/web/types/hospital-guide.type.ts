export interface HospitalGuideStep {
  readonly stepNumber: string
  readonly title: string
  readonly description: string
}

export interface HospitalGuideQuickLink {
  readonly id: string
  readonly title: string
  readonly description: string
  readonly href: string
  readonly ctaLabel: string
}

export interface HospitalGuideData {
  readonly title: string
  readonly subtitle: string
  readonly preparationHeading: string
  readonly preparationSubtitle: string
  readonly preparationChecklist: readonly string[]
  readonly imageSrc: string
  readonly imageAlt: string
  readonly stepsHeading: string
  readonly stepsSubtitle: string
  readonly steps: readonly HospitalGuideStep[]
  readonly contactsHeading: string
  readonly contactsSubtitle: string
  readonly quickLinks: readonly HospitalGuideQuickLink[]
}

