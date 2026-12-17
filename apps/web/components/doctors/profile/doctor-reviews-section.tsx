"use client"

import { type FormEvent, useMemo, useState } from "react"
import Link from "next/link"
import { Star } from "lucide-react"

import type { DoctorReviewItem } from "@/types/doctor.type"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Input } from "@arogdisha/ui/components/ui/input"
import { Label } from "@arogdisha/ui/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@arogdisha/ui/components/ui/select"
import { Textarea } from "@arogdisha/ui/components/ui/textarea"

const VISIT_CONTEXT_OPTIONS = [
  "চেম্বার পরামর্শ",
  "ফলো-আপ",
  "প্রসূতি পরামর্শ",
  "প্রাথমিক চিকিৎসা",
] as const

const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"]

function toBengaliNumber(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => BENGALI_DIGITS[Number(digit)] ?? digit)
}

interface DoctorReviewsSectionProps {
  readonly defaultReviews: readonly DoctorReviewItem[]
}

export function DoctorReviewsSection({
  defaultReviews,
}: DoctorReviewsSectionProps) {
  const [reviews, setReviews] = useState<readonly DoctorReviewItem[]>(defaultReviews)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5)
  const [authorName, setAuthorName] = useState("")
  const [visitContext, setVisitContext] = useState<string>(VISIT_CONTEXT_OPTIONS[0])
  const [comment, setComment] = useState("")
  const [formError, setFormError] = useState<string | null>(null)
  const [submittedSuccess, setSubmittedSuccess] = useState(false)

  const summary = useMemo(() => {
    const total = reviews.length
    const counts: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    let sum = 0

    for (const review of reviews) {
      counts[review.rating] += 1
      sum += review.rating
    }

    const average = total > 0 ? (sum / total).toFixed(1) : null
    return { total, counts, average }
  }, [reviews])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmedName = authorName.trim()
    const trimmedComment = comment.trim()

    if (!trimmedName || !trimmedComment) {
      setFormError("অনুগ্রহ করে আপনার নাম এবং রিভিউ লিখুন।")
      return
    }

    const newReview: DoctorReviewItem = {
      id: `rev-${Date.now()}`,
      authorName: trimmedName,
      rating,
      visitContext,
      comment: trimmedComment,
      createdAtLabel: "আজ",
    }

    setReviews((prev) => [newReview, ...prev])
    setAuthorName("")
    setComment("")
    setRating(5)
    setFormError(null)
    setSubmittedSuccess(true)
    setIsFormOpen(false)
  }

  return (
    <section
      id="reviews"
      aria-labelledby="doctor-reviews-heading"
      className="scroll-mt-24 bg-muted py-10"
    >
      <div className="container space-y-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h2
              id="doctor-reviews-heading"
              className="text-2xl font-bold text-primary sm:text-3xl"
            >
              রেটিং ও মানুষের রিভিউ
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              প্রকাশিত রিভিউ সবাই পড়তে পারবেন।
            </p>
          </div>

          <Button
            type="button"
            variant="action"
            size="lg"
            onClick={() => {
              setIsFormOpen((prev) => !prev)
              setSubmittedSuccess(false)
            }}
            className="sm:w-52"
          >
            {isFormOpen ? "ফর্ম বন্ধ করুন" : "রিভিউ লিখুন"}
          </Button>
        </div>

        {submittedSuccess ? (
          <div
            role="status"
            className="rounded-xl border border-action/30 bg-accent px-4 py-3 text-base font-medium text-primary"
          >
            আপনার রেটিং ও রিভিউ যোগ করা হয়েছে।
          </div>
        ) : null}

        {isFormOpen ? (
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-xl border border-border bg-background p-6"
          >
            <h3 className="text-xl font-bold text-primary">
              আপনার অভিজ্ঞতা ও রেটিং দিন
            </h3>

            <div className="space-y-2">
              <Label className="text-base font-medium text-primary">
                রেটিং নির্বাচন করুন
              </Label>
              <div className="flex flex-wrap items-center gap-2">
                {([1, 2, 3, 4, 5] as const).map((starValue) => (
                  <Button
                    key={starValue}
                    type="button"
                    variant={rating >= starValue ? "action" : "outline"}
                    size="sm"
                    onClick={() => setRating(starValue)}
                    aria-label={`${toBengaliNumber(starValue)} স্টার`}
                    className="gap-1"
                  >
                    <Star
                      className="size-4 fill-current"
                      aria-hidden="true"
                    />
                    <span>{toBengaliNumber(starValue)}</span>
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="review-author" className="text-base text-primary">
                  আপনার নাম
                </Label>
                <Input
                  id="review-author"
                  value={authorName}
                  onChange={(event) => setAuthorName(event.target.value)}
                  placeholder="যেমন: মো. করিম"
                  className="h-11 text-base"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-base text-primary">পরামর্শের ধরন</Label>
                <Select
                  value={visitContext}
                  onValueChange={(value) => {
                    if (value !== null) setVisitContext(value)
                  }}
                >
                  <SelectTrigger
                    aria-label="পরামর্শের ধরন"
                    className="h-11 w-full text-base"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {VISIT_CONTEXT_OPTIONS.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="review-comment" className="text-base text-primary">
                আপনার অভিজ্ঞতা
              </Label>
              <Textarea
                id="review-comment"
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="ব্যক্তিগত চিকিৎসা তথ্য বা যাচাইহীন অভিযোগ ছাড়া আপনার অভিজ্ঞতা লিখুন..."
                rows={3}
                className="text-base"
              />
            </div>

            {formError ? (
              <p className="text-sm font-medium text-destructive">{formError}</p>
            ) : null}

            <div className="flex flex-wrap gap-3">
              <Button type="submit" variant="action" size="lg">
                রিভিউ জমা দিন
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => setIsFormOpen(false)}
              >
                বাতিল
              </Button>
            </div>
          </form>
        ) : null}

        <div className="grid items-start gap-6 lg:grid-cols-12">
          <div className="space-y-3 rounded-xl border border-border bg-background p-6 lg:col-span-4">
            <p className="text-4xl font-bold text-primary">
              {summary.average ? `${toBengaliNumber(summary.average)} / ৫` : "— / ৫"}
            </p>
            <div className="flex items-center gap-1 text-chart-4">
              {([1, 2, 3, 4, 5] as const).map((starValue) => {
                const filled =
                  summary.average !== null &&
                  Number(summary.average) >= starValue - 0.3
                return (
                  <Star
                    key={starValue}
                    className={`size-6 ${filled ? "fill-current" : ""}`}
                    aria-hidden="true"
                  />
                )
              })}
            </div>
            <p className="text-base font-medium text-muted-foreground sm:text-lg">
              {toBengaliNumber(summary.total)}টি প্রকাশিত রিভিউ
            </p>

            <div className="space-y-2 pt-1">
              {([5, 4, 3, 2, 1] as const).map((starKey) => {
                const count = summary.counts[starKey]
                const percent =
                  summary.total > 0 ? Math.round((count / summary.total) * 100) : 0
                return (
                  <div
                    key={starKey}
                    className="flex items-center gap-2.5 text-sm text-muted-foreground sm:text-base"
                  >
                    <span className="w-9 shrink-0">{starKey} ★</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-border">
                      <div
                        className="h-full rounded-full bg-action transition-all"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="w-5 text-right">{toBengaliNumber(count)}</span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="space-y-4 rounded-xl border border-border bg-background p-6 lg:col-span-8">
            <h3 className="text-2xl font-bold text-primary">প্রকাশিত রিভিউ</h3>

            {reviews.length === 0 ? (
              <div className="space-y-3">
                <p className="text-xl font-medium text-foreground">
                  এখনো কোনো রিভিউ প্রকাশিত হয়নি
                </p>
                <p className="text-base text-muted-foreground sm:text-lg">
                  আপনার অভিজ্ঞতা জানিয়ে অন্যদের সাহায্য করুন।
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="text-primary"
                    onClick={() => setIsFormOpen(true)}
                  >
                    প্রথম রিভিউ লিখুন
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className="text-primary"
                    render={<Link href="/experiences" />}
                  >
                    অভিযোগ ও অভিজ্ঞতা দেখুন
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <article
                    key={review.id}
                    className="space-y-2 rounded-xl border border-border bg-muted/50 p-4"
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

                    <div className="flex items-center gap-1 text-chart-4">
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
                ))}
              </div>
            )}
          </div>
        </div>

        <p className="text-sm text-muted-foreground sm:text-base">
          অনুমোদিত রিভিউ থেকেই গড় রেটিং গণনা হবে। এটি চিকিৎসার গুণমানের প্রমাণ
          নয়।
        </p>
      </div>
    </section>
  )
}

