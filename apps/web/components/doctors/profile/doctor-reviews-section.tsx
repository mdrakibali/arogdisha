import { PublicReviewsSection } from "@/components/shared/public-reviews-section"
import type { DoctorReviewItem } from "@/types/doctor.type"
import type { DemoReviewItem } from "@/types/review.type"

type DoctorReviewsSectionProps = {
  readonly defaultReviews: readonly DoctorReviewItem[]
  readonly demoReviews?: readonly DemoReviewItem[]
}

export function DoctorReviewsSection({
  defaultReviews,
  demoReviews,
}: DoctorReviewsSectionProps) {
  return (
    <PublicReviewsSection
      approvedReviews={defaultReviews}
      demoReviews={demoReviews}
      headingId="doctor-reviews-heading"
      showReviewActions
    />
  )
}
