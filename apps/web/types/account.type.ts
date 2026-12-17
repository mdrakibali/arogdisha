export type AccountNavId =
  "profile" | "reviews" | "contributions" | "complaints" | "settings"

export type ContributionStatus = "needs-revision" | "pending" | "approved"

export interface AccountContributionItem {
  readonly id: string
  readonly code: string
  readonly kind?: "new" | "correction"
  readonly title: string
  readonly status: ContributionStatus
  readonly statusLabel: string
  readonly subtitle: string
  readonly fieldLabel?: string
  readonly previousValue?: string
  readonly proposedValue?: string
  readonly note?: string
  readonly editHref?: string
}

export type ComplaintTrackStatus = "pending" | "completed"

export interface AccountComplaintItem {
  readonly id: string
  readonly title: string
  readonly status: ComplaintTrackStatus
  readonly statusLabel: string
  readonly note: string
  readonly visibilityNote: string
}

export interface AccountReviewItem {
  readonly id: string
  readonly targetName: string
  readonly rating: 1 | 2 | 3 | 4 | 5
  readonly status: "pending" | "completed"
  readonly statusLabel: string
  readonly comment: string
  readonly dateLabel: string
}
