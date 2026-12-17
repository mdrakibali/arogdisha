import { PublicReviewsSection } from "@/components/shared/public-reviews-section"
import type { PublicReviewsSectionProps } from "@/types/review.type"

type ClinicReviewsSectionProps = Pick<
  PublicReviewsSectionProps,
  "approvedReviews" | "demoReviews"
>

export function ClinicReviewsSection({
  approvedReviews,
  demoReviews,
}: ClinicReviewsSectionProps) {
  return (
    <PublicReviewsSection
      approvedReviews={approvedReviews}
      demoReviews={demoReviews}
      headingId="clinic-reviews-heading"
      showReviewActions
    />
  )
}
