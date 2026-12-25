import Form from "next/form"
import Link from "next/link"
import type { ReviewTargetType } from "@arogdisha/contracts"

import { DirectoryFilterSelect } from "@/components/shared/directory-filter-form"
import { DirectoryPagination } from "@/components/shared/directory-pagination"
import { PublicReviewsSection } from "@/components/shared/public-reviews-section"
import { ReviewFormToggle } from "@/components/shared/review-form-toggle"
import { parsePage, queryValue, type RouteQuery } from "@/lib/route-query"
import { getCurrentProfile } from "@/services/account.service"
import { getPublicReviews } from "@/services/review.service"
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
  const showFilters = summary.totalReviews > 0 || rating !== undefined

  return (
    <PublicReviewsSection
      approvedReviews={reviews.data}
      summary={summary}
      headingId="public-reviews-heading"
      filters={
        showFilters ? (
          <Form
            action={pathname + "#reviews"}
            className="grid grid-cols-2 items-end gap-2 sm:flex sm:flex-wrap sm:gap-2.5"
          >
            {typeof query.doctorPage === "string" ? (
              <input name="doctorPage" type="hidden" value={query.doctorPage} />
            ) : null}
            <div className="min-w-0 sm:w-36">
              <DirectoryFilterSelect
                name="rating"
                label="রেটিং"
                value={rating?.toString()}
                options={[
                  { value: "", label: "সব রেটিং" },
                  ...[1, 2, 3, 4, 5].map((value) => ({
                    value: String(value),
                    label: `${new Intl.NumberFormat("bn-BD").format(value)} ★`,
                  })),
                ]}
              />
            </div>
            <div className="min-w-0 sm:w-36">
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
            </div>
            <Button
              type="submit"
              variant="outline"
              className="col-span-2 min-h-11 rounded-lg sm:col-span-1 sm:w-auto"
            >
              ফিল্টার করুন
            </Button>
          </Form>
        ) : undefined
      }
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
