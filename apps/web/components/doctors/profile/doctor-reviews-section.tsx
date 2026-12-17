import { useMemo } from "react"
import { Star } from "lucide-react"

import type { DoctorReviewItem } from "@/types/doctor.type"
import { Badge } from "@arogdisha/ui/components/ui/badge"

const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"]

function toBengaliNumber(value: number | string): string {
  return String(value).replace(
    /\d/g,
    (digit) => BENGALI_DIGITS[Number(digit)] ?? digit,
  )
}

interface DoctorReviewsSectionProps {
  readonly defaultReviews: readonly DoctorReviewItem[]
}

export function DoctorReviewsSection({
  defaultReviews,
}: DoctorReviewsSectionProps) {
  const summary = useMemo(() => {
    const counts: Record<1 | 2 | 3 | 4 | 5, number> = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    }
    let totalRating = 0

    for (const review of defaultReviews) {
      counts[review.rating] += 1
      totalRating += review.rating
    }

    return {
      total: defaultReviews.length,
      counts,
      average:
        defaultReviews.length > 0
          ? (totalRating / defaultReviews.length).toFixed(1)
          : null,
    }
  }, [defaultReviews])

  return (
    <section
      id="reviews"
      aria-labelledby="doctor-reviews-heading"
      className="scroll-mt-24 bg-muted py-10"
    >
      <div className="container flex flex-col gap-5">
        <div>
          <h2
            id="doctor-reviews-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            রেটিং ও মানুষের রিভিউ
          </h2>
          <p className="text-base text-muted-foreground">
            কেবল অনুমোদিত রিভিউ থেকে রেটিং গণনা করা হয়।
          </p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-6 lg:col-span-4">
            <p className="text-4xl font-bold text-primary">
              {summary.average
                ? `${toBengaliNumber(summary.average)} / ৫`
                : "— / ৫"}
            </p>
            <div
              className="flex items-center gap-1 text-chart-4"
              aria-label={
                summary.average
                  ? `${toBengaliNumber(summary.average)} / ৫`
                  : "এখনো কোনো অনুমোদিত রেটিং নেই"
              }
            >
              {([1, 2, 3, 4, 5] as const).map((starValue) => (
                <Star
                  key={starValue}
                  className={`size-6 ${
                    summary.average !== null &&
                    Number(summary.average) >= starValue - 0.3
                      ? "fill-current"
                      : ""
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>
            <p className="text-base font-medium text-muted-foreground">
              {toBengaliNumber(summary.total)}টি অনুমোদিত রিভিউ
            </p>
            <div className="flex flex-col gap-2 pt-1">
              {([5, 4, 3, 2, 1] as const).map((starKey) => {
                const count = summary.counts[starKey]
                const percent =
                  summary.total > 0
                    ? Math.round((count / summary.total) * 100)
                    : 0

                return (
                  <div
                    key={starKey}
                    className="flex items-center gap-2.5 text-sm text-muted-foreground sm:text-base"
                  >
                    <span className="w-9 shrink-0">{starKey} ★</span>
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
            <h3 className="text-2xl font-bold text-primary">
              প্রকাশিত রিভিউ
            </h3>
            {defaultReviews.length === 0 ? (
              <p className="text-base text-muted-foreground">
                এখনো কোনো অনুমোদিত রিভিউ প্রকাশিত হয়নি। রিভিউ জমা দেওয়ার
                সুবিধা চালু হলে জানানো হবে।
              </p>
            ) : (
              defaultReviews.map((review) => (
                <article
                  key={review.id}
                  className="flex flex-col gap-2 rounded-xl border border-border bg-muted/50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-semibold text-primary sm:text-lg">
                        {review.authorName}
                      </span>
                      <Badge variant="secondary">{review.visitContext}</Badge>
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {review.createdAtLabel}
                    </span>
                  </div>
                  <div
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

        <p className="text-sm text-muted-foreground sm:text-base">
          রিভিউ চিকিৎসার গুণমানের প্রমাণ নয়। প্রকাশের আগে প্রতিটি রিভিউ
          যাচাই করা হয়।
        </p>
      </div>
    </section>
  )
}
