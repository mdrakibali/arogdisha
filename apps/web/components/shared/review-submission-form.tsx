"use client"

import { useState, type FormEvent } from "react"
import { Star } from "lucide-react"

import { Button } from "@arogdisha/ui/components/ui/button"
import { Input } from "@arogdisha/ui/components/ui/input"
import { Label } from "@arogdisha/ui/components/ui/label"
import { Textarea } from "@arogdisha/ui/components/ui/textarea"

type ReviewSubmissionFormProps = {
  readonly onClose: () => void
}

const STAR_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: "১ স্টার (খুবই খারাপ)",
  2: "২ স্টার (সন্তোষজনক নয়)",
  3: "৩ স্টার (মোটামুটি)",
  4: "৪ স্টার (ভালো)",
  5: "৫ স্টার (অসাধারণ)",
}

export function ReviewSubmissionForm({ onClose }: ReviewSubmissionFormProps) {
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5 | 0>(0)
  const [hoveredRating, setHoveredRating] = useState<number>(0)
  const [authorName, setAuthorName] = useState("")
  const [visitContext, setVisitContext] = useState("")
  const [comment, setComment] = useState("")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (rating === 0) {
      setErrorMessage("অনুগ্রহ করে ১ থেকে ৫-এর মধ্যে একটি রেটিং নির্বাচন করুন।")
      return
    }
    if (authorName.trim().length < 2) {
      setErrorMessage("অনুগ্রহ করে আপনার নাম লিখুন।")
      return
    }
    if (comment.trim().length < 5) {
      setErrorMessage("অনুগ্রহ করে অন্তত ৫ অক্ষরের একটি মন্তব্য লিখুন।")
      return
    }

    setErrorMessage(null)
    setSubmitted(true)
  }

  const displayRating = hoveredRating || rating

  return (
    <div className="rounded-xl border border-border bg-background p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-xl font-bold text-primary sm:text-2xl">
            রেটিং ও রিভিউ লিখুন
          </h3>
          <p className="text-sm text-muted-foreground sm:text-base">
            আপনার বাস্তব অভিজ্ঞতা শেয়ার করুন। প্রকাশের আগে প্রতিটি রিভিউ যাচাই
            করা হয়।
          </p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          বন্ধ করুন
        </Button>
      </div>

      {submitted ? (
        <div className="space-y-4">
          <div className="rounded-lg border border-action/30 bg-accent p-4 text-sm text-primary sm:text-base">
            <p className="font-semibold">ধন্যবাদ! আপনার রিভিউ জমা হয়েছে।</p>
            <p className="mt-1 text-muted-foreground">
              যাচাই ও অনুমোদনের পর এটি পাবলিক তালিকায় প্রকাশিত হবে।
            </p>
          </div>
          <Button type="button" variant="outline" onClick={onClose}>
            ঠিক আছে
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>আপনার রেটিং *</Label>
            <div
              role="radiogroup"
              aria-label="১ থেকে ৫ স্টার রেটিং নির্বাচন করুন"
              className="flex flex-wrap items-center gap-1.5"
            >
              {([1, 2, 3, 4, 5] as const).map((starValue) => {
                const isFilled = displayRating >= starValue
                return (
                  <button
                    key={starValue}
                    type="button"
                    role="radio"
                    aria-checked={rating === starValue}
                    aria-label={STAR_LABELS[starValue]}
                    onMouseEnter={() => setHoveredRating(starValue)}
                    onMouseLeave={() => setHoveredRating(0)}
                    onClick={() => setRating(starValue)}
                    className="rounded-md p-1 text-chart-4 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    <Star
                      className={`size-7 ${isFilled ? "fill-current" : ""}`}
                      aria-hidden="true"
                    />
                  </button>
                )
              })}
              {rating !== 0 ? (
                <span className="ml-2 text-sm font-medium text-muted-foreground">
                  {STAR_LABELS[rating]}
                </span>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="review-author-name">আপনার নাম *</Label>
              <Input
                id="review-author-name"
                value={authorName}
                onChange={(event) => setAuthorName(event.target.value)}
                placeholder="যেমন: মো. রাকিবুল ইসলাম"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="review-visit-context">
                কোন সেবার অভিজ্ঞতা (ঐচ্ছিক)
              </Label>
              <Input
                id="review-visit-context"
                value={visitContext}
                onChange={(event) => setVisitContext(event.target.value)}
                placeholder="যেমন: রক্তের গ্রুপ ও ক্রস ম্যাচিং"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="review-comment">আপনার মন্তব্য *</Label>
            <Textarea
              id="review-comment"
              rows={3}
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              placeholder="সেবার মান, আচরণ বা অপেক্ষার সময় সম্পর্কে লিখুন..."
              required
            />
          </div>

          {errorMessage ? (
            <p role="alert" className="text-sm font-medium text-destructive">
              {errorMessage}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" variant="action" size="lg">
              রিভিউ জমা দিন
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={onClose}
            >
              বাতিল
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}

