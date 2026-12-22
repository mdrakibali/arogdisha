import type { ReviewStatus, ReviewTargetType } from "@arogdisha/contracts"

import { authenticatedClients, publicCommunityClient } from "@/lib/api-client"

export const getPublicReviews = async (
  type: ReviewTargetType,
  id: string,
  page: number,
  rating?: number,
  sort?: "newest" | "highest" | "lowest",
) => {
  const api = publicCommunityClient()
  const [reviews, summary] = await Promise.all([
    api.getPublicReviews({
      targetType: type,
      targetId: id,
      page,
      rating,
      sort,
    }),
    api.getRatingSummary(type, id),
  ])
  return { reviews, summary: summary.data }
}

export async function getMyReviews(page: number, status?: ReviewStatus) {
  const { community } = await authenticatedClients()
  return community.getMyReviews({ page, status })
}
