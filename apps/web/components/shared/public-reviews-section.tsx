import { Star } from "lucide-react"

import { toBengaliNumber } from "@arogdisha/utils"
import type { PublishedReviewItem, RatingSummary } from "@arogdisha/contracts"
import type { ReactNode } from "react"
import { Badge } from "@arogdisha/ui/components/ui/badge"

export function PublicReviewsSection({
  approvedReviews,
  summary,
  headingId,
  children,
  filters,
}: {
  approvedReviews: readonly PublishedReviewItem[]
  summary: RatingSummary
  headingId: string
  children?: ReactNode
  filters?: ReactNode
}) {
  const counts = summary.distribution
  const total = summary.totalReviews
  const average = summary.averageRating?.toFixed(1) ?? null
  const date = new Intl.DateTimeFormat("bn-BD", {
    dateStyle: "medium",
    timeZone: "Asia/Dhaka",
  })

  return (
    <section
      id="reviews"
      aria-labelledby={headingId}
      className="scroll-mt-24 bg-muted py-10"
    >
      <div className="container flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2
              id={headingId}
              className="text-2xl font-bold text-primary sm:text-3xl"
            >
              রেটিং ও মানুষের রিভিউ
            </h2>
            <p className="text-base text-muted-foreground">
              কেবল অনুমোদিত রিভিউ থেকে রেটিং গণনা করা হয়।
            </p>
          </div>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-6 lg:col-span-4">
            <p className="text-4xl font-bold text-primary">
              {average ? `${toBengaliNumber(average)} / ৫` : "— / ৫"}
            </p>
            <div
              role="img"
              className="flex items-center gap-1 text-chart-4"
              aria-label={
                average
                  ? `${toBengaliNumber(average)} / ৫`
                  : "এখনো কোনো অনুমোদিত রেটিং নেই"
              }
            >
              {([1, 2, 3, 4, 5] as const).map((starValue) => (
                <Star
                  key={starValue}
                  className={`size-6 ${
                    average !== null && Number(average) >= starValue - 0.3
                      ? "fill-current"
                      : ""
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>
            <p className="text-base font-medium text-muted-foreground">
              {toBengaliNumber(total)}টি অনুমোদিত রিভিউ
            </p>
            <div className="flex flex-col gap-2 pt-1">
              {([5, 4, 3, 2, 1] as const).map((starKey) => {
                const count = counts[starKey]
                const percent =
                  total > 0 ? Math.round((count / total) * 100) : 0

                return (
                  <div
                    key={starKey}
                    className="flex items-center gap-2.5 text-sm text-muted-foreground sm:text-base"
                  >
                    <span className="w-9 shrink-0">
                      {toBengaliNumber(starKey)} ★
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-border">
                      <div
                        className="h-full rounded-full bg-action"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="w-5 text-right">
                      {toBengaliNumber(count)}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-xl border border-border bg-background p-6 lg:col-span-8">
            <h3 className="text-2xl font-bold text-primary">প্রকাশিত রিভিউ</h3>
            {filters}
            {approvedReviews.length === 0 ? (
              <p className="text-base text-muted-foreground">
                এই পৃষ্ঠায় কোনো অনুমোদিত রিভিউ নেই।
              </p>
            ) : (
              approvedReviews.map((review) => (
                <article
                  key={review.id}
                  className="flex flex-col gap-2 rounded-xl border border-border bg-muted/50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-semibold text-primary sm:text-lg">
                        {review.authorName}
                      </span>
                      {review.visitContext ? (
                        <Badge variant="secondary">{review.visitContext}</Badge>
                      ) : null}
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {date.format(new Date(review.publishedAt))}
                    </span>
                  </div>
                  <div
                    role="img"
                    className="flex items-center gap-1 text-chart-4"
                    aria-label={`${toBengaliNumber(review.rating)} / ৫`}
                  >
                    {([1, 2, 3, 4, 5] as const).map((starValue) => (
                      <Star
                        key={starValue}
                        className={`size-4 ${
                          review.rating >= starValue ? "fill-current" : ""
                        }`}
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <p className="text-base leading-relaxed text-foreground">
                    {review.comment}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>

        {children}
        <p className="text-sm text-muted-foreground sm:text-base">
          রিভিউ চিকিৎসার গুণমানের প্রমাণ নয়। প্রকাশের আগে প্রতিটি রিভিউ যাচাই করা
          হয়।
        </p>
      </div>
    </section>
  )
}
