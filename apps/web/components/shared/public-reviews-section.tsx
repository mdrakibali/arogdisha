"use client"

import { useState } from "react"
import { Star } from "lucide-react"

import { ReviewSubmissionForm } from "@/components/shared/review-submission-form"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"

import type { PublicReviewsSectionProps } from "@/types/review.type"

const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"]

function toBengaliNumber(value: number | string): string {
  return String(value).replace(
    /\d/g,
    (digit) => BENGALI_DIGITS[Number(digit)] ?? digit,
  )
}

export function PublicReviewsSection({
  approvedReviews,
  demoReviews,
  headingId,
  showReviewActions = false,
}: PublicReviewsSectionProps) {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const isDemo = demoReviews !== undefined
  const visibleReviews = demoReviews ?? approvedReviews
  const counts: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  }
  let totalRating = 0

  for (const review of visibleReviews) {
    counts[review.rating] += 1
    totalRating += review.rating
  }

  const total = visibleReviews.length
  const average = total > 0 ? (totalRating / total).toFixed(1) : null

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
              {isDemo
                ? "ডেমো রেটিং ও রিভিউ — বাস্তব ব্যবহারকারীর অভিজ্ঞতা নয়।"
                : "কেবল অনুমোদিত রিভিউ থেকে রেটিং গণনা করা হয়।"}
            </p>
          </div>
          {showReviewActions && (
            <Button
              type="button"
              variant="action"
              size="lg"
              aria-expanded={isFormOpen}
              onClick={() => setIsFormOpen((prev) => !prev)}
            >
              রিভিউ লিখুন
            </Button>
          )}
        </div>

        {showReviewActions && isFormOpen ? (
          <ReviewSubmissionForm onClose={() => setIsFormOpen(false)} />
        ) : null}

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
              {toBengaliNumber(total)}টি {isDemo ? "ডেমো" : "অনুমোদিত"} রিভিউ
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
            <h3 className="text-2xl font-bold text-primary">
              {isDemo ? "ডেমো রিভিউ" : "প্রকাশিত রিভিউ"}
            </h3>
            {visibleReviews.length === 0 ? (
              <div className="flex flex-col items-start gap-3">
                <p className="text-base text-muted-foreground">
                  {showReviewActions
                    ? "এখনো কোনো অনুমোদিত রিভিউ প্রকাশিত হয়নি। আপনার অভিজ্ঞতা থাকলে প্রথম রিভিউ লিখুন।"
                    : "এখনো কোনো অনুমোদিত রিভিউ প্রকাশিত হয়নি। রিভিউ জমা দেওয়ার সুবিধা চালু হলে জানানো হবে।"}
                </p>
                {showReviewActions && (
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => {
                      setIsFormOpen(true)
                      document
                        .getElementById("reviews")
                        ?.scrollIntoView({ behavior: "smooth" })
                    }}
                  >
                    প্রথম রিভিউ লিখুন
                  </Button>
                )}
              </div>
            ) : (
              visibleReviews.map((review) => (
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

        <p className="text-sm text-muted-foreground sm:text-base">
          {isDemo
            ? "এগুলো UI পরীক্ষার জন্য কাল্পনিক রিভিউ; বাস্তব চিকিৎসক, প্রতিষ্ঠান বা চিকিৎসার মূল্যায়ন নয়।"
            : "রিভিউ চিকিৎসার গুণমানের প্রমাণ নয়। প্রকাশের আগে প্রতিটি রিভিউ যাচাই করা হয়।"}
        </p>
      </div>
    </section>
  )
}
