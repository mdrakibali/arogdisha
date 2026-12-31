import Link from "next/link"
import type { ReviewTargetType } from "@arogdisha/contracts"

import { DirectoryPagination } from "@/components/shared/directory-pagination"
import { PublicReviewsSection } from "@/components/shared/public-reviews-section"
import { ReviewFormToggle } from "@/components/shared/review-form-toggle"
import { parsePage, type RouteQuery } from "@/lib/route-query"
import { getCurrentProfile } from "@/services/account.service"
import { getPublicReviews } from "@/services/review.service"

export async function EntityReviews({
  type,
  id,
  pathname,
  query,
}: {
  type: ReviewTargetType
  id: string
  pathname: string
  query: RouteQuery
}) {
  const [{ reviews, summary }, session] = await Promise.all([
    getPublicReviews(type, id, parsePage(query.reviewPage)),
    getCurrentProfile().catch(() => null),
  ])

  return (
    <PublicReviewsSection
      approvedReviews={reviews.data}
      summary={summary}
      headingId="public-reviews-heading"
    >
      {session?.status === "active" ? (
        <ReviewFormToggle type={type} id={id} />
      ) : null}
      {session?.status === "signed-out" ? (
        <Link
          className="inline-flex min-h-10 w-fit items-center rounded-lg border border-action/40 bg-background px-4 text-sm font-semibold text-action transition-colors hover:bg-accent"
          href={`/login?next=${encodeURIComponent(pathname + "#reviews")}`}
        >
          রিভিউ লিখতে লগইন করুন
        </Link>
      ) : null}
      {session?.status === "forbidden" ? (
        <p role="status" className="text-sm text-muted-foreground">
          এই অ্যাকাউন্ট থেকে রিভিউ জমা দেওয়ার অনুমতি নেই।
        </p>
      ) : null}
      <DirectoryPagination
        pathname={pathname}
        query={query}
        meta={reviews.meta}
        pageKey="reviewPage"
      />
    </PublicReviewsSection>
  )
}
