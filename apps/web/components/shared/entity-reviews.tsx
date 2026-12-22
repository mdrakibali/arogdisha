import Link from "next/link"
import { ReviewFormToggle } from "@/components/shared/review-form-toggle"
import { getCurrentProfile } from "@/services/account.service"
import type { ReviewTargetType } from "@arogdisha/contracts"

import { DirectoryPagination } from "@/components/shared/directory-pagination"
import { PublicReviewsSection } from "@/components/shared/public-reviews-section"
import { parsePage, queryValue, type RouteQuery } from "@/lib/route-query"
import { getPublicReviews } from "@/services/review.service"
import { DirectoryFilterSelect } from "@/components/shared/directory-filter-form"
import { Button } from "@arogdisha/ui/components/ui/button"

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
  const ratingValue = queryValue(query.rating)
  const rating =
    ratingValue && /^[1-5]$/.test(ratingValue) ? Number(ratingValue) : undefined
  const sortValue = queryValue(query.reviewSort)
  const sort =
    sortValue === "highest" || sortValue === "lowest" ? sortValue : "newest"
  const [{ reviews, summary }, session] = await Promise.all([
    getPublicReviews(type, id, parsePage(query.reviewPage), rating, sort),
    getCurrentProfile().catch(() => null),
  ])
  return (
    <PublicReviewsSection
      approvedReviews={reviews.data}
      summary={summary}
      headingId="public-reviews-heading"
      filters={
        <form
          action={pathname + "#reviews"}
          method="get"
          className="flex flex-wrap items-end gap-3"
        >
          {typeof query.doctorPage === "string" ? (
            <input name="doctorPage" type="hidden" value={query.doctorPage} />
          ) : null}
          <DirectoryFilterSelect
            name="rating"
            label="রেটিং"
            value={rating?.toString()}
            options={[
              { value: "", label: "সব রেটিং" },
              ...[1, 2, 3, 4, 5].map((value) => ({
                value: String(value),
                label: new Intl.NumberFormat("bn-BD").format(value),
              })),
            ]}
          />
          <DirectoryFilterSelect
            name="reviewSort"
            label="সাজান"
            value={sort}
            options={[
              { value: "newest", label: "সর্বশেষ" },
              { value: "highest", label: "উচ্চ রেটিং" },
              { value: "lowest", label: "কম রেটিং" },
            ]}
          />
          <Button type="submit" variant="outline">
            ফিল্টার করুন
          </Button>
        </form>
      }
    >
      {session?.status === "active" ? (
        <ReviewFormToggle type={type} id={id} />
      ) : null}
      {session?.status === "signed-out" ? (
        <Link
          className="text-action underline"
          href={`/login?next=${encodeURIComponent(pathname + "#reviews")}`}
        >
          রিভিউ লিখতে লগইন করুন
        </Link>
      ) : null}
      {session?.status === "forbidden" ? (
        <p role="status">এই অ্যাকাউন্ট থেকে রিভিউ জমা দেওয়ার অনুমতি নেই।</p>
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
