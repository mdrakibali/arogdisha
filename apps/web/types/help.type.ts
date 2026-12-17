export type HelpTopicIconKey =
  | "hospital"
  | "guidance"
  | "correction"
  | "contribute"
  | "emergency"
  | "faq"

export interface HelpAreaOption {
  readonly value: string
  readonly label: string
}

export interface HelpTopicCardItem {
  readonly id: string
  readonly title: string
  readonly description: string
  readonly buttonLabel: string
  readonly href: string
  readonly icon: HelpTopicIconKey
  readonly keywords: readonly string[]
}

