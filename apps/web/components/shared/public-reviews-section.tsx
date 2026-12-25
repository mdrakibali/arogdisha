import type { ReactNode } from "react"
import { MessageSquareText, Star } from "lucide-react"

import { toBengaliNumber } from "@arogdisha/utils"
import type { PublishedReviewItem, RatingSummary } from "@arogdisha/contracts"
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
      className="scroll-mt-24 bg-muted py-7 sm:py-10"
    >
      <div className="container flex flex-col gap-5">
        <div className="space-y-1">
          <h2
            id={headingId}
            className="text-xl font-bold text-primary sm:text-3xl"
          >
            রেটিং ও মানুষের রিভিউ
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            কেবল অনুমোদিত রিভিউ থেকে রেটিং গণনা করা হয়।
          </p>
        </div>

        <div className="grid items-start gap-4 sm:gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-4 sm:p-6 lg:col-span-4">
            <p className="text-3xl font-bold text-primary sm:text-4xl">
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
                  className={`size-5 sm:size-6 ${
                    average !== null && Number(average) >= starValue - 0.3
                      ? "fill-current"
                      : ""
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>
            <p className="text-sm font-medium text-muted-foreground sm:text-base">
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
                    className="flex items-center gap-2.5 text-sm text-muted-foreground"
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

          <div className="flex flex-col gap-4 rounded-xl border border-border bg-background p-4 sm:p-6 lg:col-span-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-lg font-bold text-primary sm:text-xl">
                প্রকাশিত রিভিউ
              </h3>
            </div>
            {filters}
            {approvedReviews.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-border bg-muted/30 px-4 py-8 text-center">
                <span className="flex size-11 items-center justify-center rounded-full bg-accent text-action">
                  <MessageSquareText className="size-5" aria-hidden="true" />
                </span>
                <p className="text-sm font-semibold text-primary sm:text-base">
                  এখনো কোনো অনুমোদিত রিভিউ নেই
                </p>
                <p className="max-w-sm text-xs text-muted-foreground sm:text-sm">
                  আপনার অভিজ্ঞতা শেয়ার করুন; মডারেটরের যাচাইয়ের পর এখানে প্রকাশিত
                  হবে।
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {approvedReviews.map((review) => (
                  <article
                    key={review.id}
                    className="flex flex-col gap-2 rounded-lg border border-border bg-muted/40 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-primary sm:text-base">
                          {review.authorName}
                        </span>
                        {review.visitContext ? (
                          <Badge variant="secondary">
                            {review.visitContext}
                          </Badge>
                        ) : null}
                      </div>
                      <span className="text-xs text-muted-foreground sm:text-sm">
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
                    <p className="text-sm leading-relaxed text-foreground sm:text-base">
                      {review.comment}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>

        {children}
        <p className="text-xs text-muted-foreground sm:text-sm">
          রিভিউ চিকিৎসার গুণমানের প্রমাণ নয়। প্রকাশের আগে প্রতিটি রিভিউ যাচাই করা
          হয়।
        </p>
      </div>
    </section>
  )
}
