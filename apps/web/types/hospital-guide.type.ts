import type { IllustrationName } from "@/constants/illustration.constant"

export type GuideNeedIcon =
  "doctor" | "test" | "emergency" | "medicine" | "blood" | "admitted"

export interface GuideRouteStep {
  readonly title: string
  readonly description: string
  readonly illustration: IllustrationName
}

export interface GuideNeed {
  readonly id: string
  readonly label: string
  readonly hint: string
  readonly icon: GuideNeedIcon
  readonly steps: readonly GuideRouteStep[]
  readonly link?: { readonly label: string; readonly href: string }
}

export interface HospitalGuideQuickLink {
  readonly id: string
  readonly title: string
  readonly description: string
  readonly href: string
  readonly ctaLabel: string
}
