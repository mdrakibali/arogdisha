import { notFound } from "next/navigation"

import { ReviewModerationDetailClient } from "@/components/reviews/review-moderation-detail-client"
import { ADMIN_REVIEW_DETAILS } from "@/mocks/admin.mock"

type AdminReviewDetailPageProps = {
  readonly params: Promise<{ id: string }>
}

export default async function AdminReviewDetailPage({
  params,
}: AdminReviewDetailPageProps) {
  const { id } = await params
  const review = ADMIN_REVIEW_DETAILS[id]

  if (!review) {
    notFound()
  }

  return <ReviewModerationDetailClient review={review} />
}

