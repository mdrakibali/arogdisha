"use client"

import { useActionState, useState } from "react"
import type { ReviewTargetType } from "@arogdisha/contracts"
import { ActionForm } from "@/components/shared/action-form"
import { TurnstileField } from "@/components/shared/turnstile-field"
import { Star } from "lucide-react"

import { submitReviewAction } from "@/actions/review.action"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { createInitialFormState } from "@arogdisha/ui/lib/form-data"
import {
  RadioGroup,
  RadioGroupItem,
} from "@arogdisha/ui/components/ui/radio-group"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Field,
  FieldError,
  FieldLabel,
} from "@arogdisha/ui/components/ui/field"

type ReviewSubmissionFormProps = {
  readonly onClose: () => void
  readonly targetType: ReviewTargetType
  readonly targetId: string
}

export const STAR_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: "১ স্টার (খুবই খারাপ)",
  2: "২ স্টার (সন্তোষজনক নয়)",
  3: "৩ স্টার (মোটামুটি)",
  4: "৪ স্টার (ভালো)",
  5: "৫ স্টার (অসাধারণ)",
}

export function ReviewSubmissionForm({
  onClose,
  targetType,
  targetId,
}: ReviewSubmissionFormProps) {
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5 | 0>(0)
  const [hoveredRating, setHoveredRating] = useState<number>(0)
  const [state, formAction, pending] = useActionState(
    submitReviewAction,
    createInitialFormState(),
  )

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
            আপনার বাস্তব অভিজ্ঞতা শেয়ার করুন। প্রকাশের আগে প্রতিটি রিভিউ যাচাই করা
            হয়।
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
        <ActionForm action={formAction} state={state} className="space-y-4">
          <input type="hidden" name="targetType" value={targetType} />
          <input type="hidden" name="targetId" value={targetId} />
          <Field data-invalid={ratingError ? "true" : undefined}>
            <FieldLabel>
              <span>আপনার রেটিং</span>
              <span className="text-destructive" aria-hidden="true">
                *
              </span>
            </FieldLabel>
            <RadioGroup
              name="rating"
              value={rating ? String(rating) : null}
              onValueChange={(value) =>
                setRating(
                  ([1, 2, 3, 4, 5] as const).find(
                    (star) => String(star) === value,
                  ) ?? 0,
                )
              }
              aria-label="১ থেকে ৫ স্টার রেটিং নির্বাচন করুন"
              aria-invalid={ratingError ? true : undefined}
              className="flex flex-wrap items-center gap-1.5"
            >
              {([1, 2, 3, 4, 5] as const).map((starValue) => (
                <span
                  key={starValue}
                  className="relative inline-flex text-chart-4 transition-transform hover:scale-110"
                  onMouseEnter={() => setHoveredRating(starValue)}
                  onMouseLeave={() => setHoveredRating(0)}
                >
                  <RadioGroupItem
                    value={String(starValue)}
                    aria-label={STAR_LABELS[starValue]}
                    className="size-11 rounded-md border-0 after:inset-0 focus-visible:ring-ring data-checked:bg-transparent [&_[data-slot=radio-group-indicator]]:hidden"
                  />
                  <Star
                    className={`pointer-events-none absolute inset-0 m-auto size-7 ${displayRating >= starValue ? "fill-current" : ""}`}
                    aria-hidden="true"
                  />
                </span>
              ))}
              {rating !== 0 ? (
                <span className="ml-2 text-sm font-medium text-muted-foreground">
                  {STAR_LABELS[rating]}
                </span>
              ) : null}
            </RadioGroup>
            {ratingError ? (
              <FieldError aria-live="polite">{ratingError}</FieldError>
            ) : null}
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput
              id="review-visit-context"
              name="visitContext"
              label="কোন সেবার অভিজ্ঞতা (ঐচ্ছিক)"
              defaultValue={state.inputs?.visitContext ?? ""}
              placeholder="যেমন: ডাক্তার দেখানো, রক্ত পরীক্ষা"
              maxLength={160}
              error={state.errors?.visitContext}
            />
          </div>

          <FormTextarea
            id="review-comment"
            name="comment"
            label="আপনার মন্তব্য"
            rows={3}
            defaultValue={state.inputs?.comment ?? ""}
            placeholder="যেমন: কতক্ষণ অপেক্ষা করতে হয়েছে, ব্যবহার কেমন ছিল"
            maxLength={1000}
            error={state.errors?.comment}
            required
          />

          <TurnstileField action="review" key={state.timestamp} />
          <FormAlert state={state} />

          <div className="flex flex-wrap items-center gap-3">
            <SubmitButton
              pending={pending}
              label="রিভিউ জমা দিন"
              pendingLabel="জমা হচ্ছে..."
              size="lg"
            />
            <Button type="button" variant="outline" size="lg" onClick={onClose}>
              বাতিল
            </Button>
          </div>
        </ActionForm>
      )}
    </div>
  )
}
