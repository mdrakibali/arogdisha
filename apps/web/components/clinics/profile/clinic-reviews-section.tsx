import { PublicReviewsSection } from "@/components/shared/public-reviews-section"
import type { PublicReviewsSectionProps } from "@/types/review.type"

type ClinicReviewsSectionProps = Pick<
  PublicReviewsSectionProps,
  "approvedReviews"
>

export function ClinicReviewsSection({
  approvedReviews,
}: ClinicReviewsSectionProps) {
  return (
    <PublicReviewsSection
      approvedReviews={approvedReviews}
      headingId="clinic-reviews-heading"
      showReviewActions
    />
  )
}
