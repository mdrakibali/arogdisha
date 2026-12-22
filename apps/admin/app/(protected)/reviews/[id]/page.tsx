import { getAdminData } from "@/services/session.service"

import { ReviewModerationDetailClient } from "@/components/reviews/review-moderation-detail-client"

type AdminReviewDetailPageProps = {
  readonly params: Promise<{ id: string }>
}

export default async function AdminReviewDetailPage({
  params,
}: AdminReviewDetailPageProps) {
  const { id } = await params
  const { data: review } = await getAdminData(
    (api) => api.getReviewById(id),
    `/reviews/${id}`,
  )

  return <ReviewModerationDetailClient key={review.updatedAt} review={review} />
}
