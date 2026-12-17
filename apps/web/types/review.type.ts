/** Public review items must come from an approved-only data source. */
export type PublishedReviewItem = {
  readonly id: string
  readonly authorName: string
  readonly rating: 1 | 2 | 3 | 4 | 5
  readonly visitContext: string
  readonly comment: string
  readonly createdAtLabel: string
}

export type PublicReviewsSectionProps = {
  readonly approvedReviews: readonly PublishedReviewItem[]
  readonly headingId: string
  readonly showReviewActions?: boolean
}
