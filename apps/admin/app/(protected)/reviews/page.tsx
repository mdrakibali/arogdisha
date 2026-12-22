import { ReviewQueue } from "@/components/reviews/review-queue"
import type { AdminSearchParams } from "@/lib/admin-query"
import { getReviews } from "@/services/moderation.service"

export default async function AdminReviewsPage({
  searchParams,
}: {
  searchParams: AdminSearchParams
}) {
  return <ReviewQueue {...await getReviews(searchParams)} />
}
