"use client"

import { useState } from "react"
import { Star } from "lucide-react"

import { reviewSubmissionSchema } from "@/validators/review.validator"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { useActionForm } from "@arogdisha/ui/hooks/use-action-form"
import {
  createFormActionSuccess,
  createValidationErrorState,
  extractFormStrings,
} from "@arogdisha/ui/lib/form-data"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Field, FieldError, FieldLabel } from "@arogdisha/ui/components/ui/field"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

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

async function submitReviewAction(
  _prevState: FormActionState<Record<string, string>>,
  formData: FormData,
): Promise<FormActionState<Record<string, string>>> {
  const rawInputs = extractFormStrings(formData)
  const parsed = reviewSubmissionSchema.safeParse(rawInputs)

  if (!parsed.success) {
    return createValidationErrorState<Record<string, string>>({
      fieldErrors: parsed.error.flatten().fieldErrors,
      inputs: rawInputs,
    })
  }

  return createFormActionSuccess({
    message:
      "ধন্যবাদ! আপনার রিভিউ জমা হয়েছে। যাচাই ও অনুমোদনের পর এটি প্রকাশিত হবে।",
    inputs: rawInputs,
  })
}

export function ReviewSubmissionForm({ onClose }: ReviewSubmissionFormProps) {
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5 | 0>(0)
  const [hoveredRating, setHoveredRating] = useState<number>(0)
  const { state, submitWithTransition, pending } =
    useActionForm(submitReviewAction)

  const displayRating = hoveredRating || rating
  const ratingError = state.errors?.rating?.[0]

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

      {state.success ? (
        <div className="space-y-4">
          <FormAlert state={state} />
          <Button type="button" variant="outline" onClick={onClose}>
            ঠিক আছে
          </Button>
        </div>
      ) : (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            submitWithTransition(new FormData(event.currentTarget))
          }}
          className="space-y-4"
        >
          <Field data-invalid={ratingError ? "true" : undefined}>
            <FieldLabel>
              <span>আপনার রেটিং</span>
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </FieldLabel>
            <input type="hidden" name="rating" value={String(rating)} />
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
            {ratingError ? (
              <FieldError aria-live="polite">{ratingError}</FieldError>
            ) : null}
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              id="review-author-name"
              name="authorName"
              label="আপনার নাম"
              defaultValue={state.inputs?.authorName ?? ""}
              placeholder="যেমন: মো. রাকিবুল ইসলাম"
              error={state.errors?.authorName}
              required
            />

            <FormInput
              id="review-visit-context"
              name="visitContext"
              label="কোন সেবার অভিজ্ঞতা (ঐচ্ছিক)"
              defaultValue={state.inputs?.visitContext ?? ""}
              placeholder="যেমন: রক্তের গ্রুপ ও ক্রস ম্যাচিং"
              error={state.errors?.visitContext}
            />
          </div>

          <FormTextarea
            id="review-comment"
            name="comment"
            label="আপনার মন্তব্য"
            rows={3}
            defaultValue={state.inputs?.comment ?? ""}
            placeholder="সেবার মান, আচরণ বা অপেক্ষার সময় সম্পর্কে লিখুন..."
            error={state.errors?.comment}
            required
          />

          <FormAlert state={state} />

          <div className="flex flex-wrap items-center gap-3">
            <SubmitButton
              pending={pending}
              label="রিভিউ জমা দিন"
              pendingLabel="জমা হচ্ছে..."
              size="lg"
            />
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
