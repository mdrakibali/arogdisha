import { PublicReviewsSection } from "@/components/shared/public-reviews-section"
import type { DoctorReviewItem } from "@/types/doctor.type"

type DoctorReviewsSectionProps = {
  readonly defaultReviews: readonly DoctorReviewItem[]
}

export function DoctorReviewsSection({
  defaultReviews,
}: DoctorReviewsSectionProps) {
  return (
    <PublicReviewsSection
      approvedReviews={defaultReviews}
      headingId="doctor-reviews-heading"
    />
  )
}
