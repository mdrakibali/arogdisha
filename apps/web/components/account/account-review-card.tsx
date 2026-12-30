"use client"

import { useActionState, useRef, useState } from "react"
import { Pencil, Star, Trash2, X } from "lucide-react"
import type { MyReviewItem } from "@arogdisha/contracts"
import { cn } from "cn"

import { deleteReviewAction, updateReviewAction } from "@/actions/review.action"
import { ActionForm } from "@/components/shared/action-form"
import { STAR_LABELS } from "@/components/shared/review-submission-form"
import {
  REVIEW_STATUS_META,
  REVIEW_TARGET_LABELS,
} from "@/constants/account.constant"
import { ConfirmActionDialog } from "@arogdisha/ui/components/common/confirm-action-dialog"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { createInitialFormState } from "@arogdisha/ui/lib/form-data"
import { Button } from "@arogdisha/ui/components/ui/button"

const BN_NUMBER = new Intl.NumberFormat("bn-BD")

export function AccountReviewCard({ item }: { readonly item: MyReviewItem }) {
  const withdrawForm = useRef<HTMLFormElement>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [edit, update, editing] = useActionState(
    updateReviewAction,
    createInitialFormState(),
  )
  const [remove, withdraw, removing] = useActionState(
    deleteReviewAction,
    createInitialFormState(),
  )
  const date = new Intl.DateTimeFormat("bn-BD", {
    dateStyle: "medium",
    timeZone: "Asia/Dhaka",
  })
  const status = REVIEW_STATUS_META[item.status]

  return (
    <article className="space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-primary">
              {REVIEW_TARGET_LABELS[item.targetType]}
            </h2>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-semibold",
                status.className,
              )}
            >
              {status.label}
            </span>
          </div>
          <div
            className="flex items-center gap-0.5"
            aria-label={`রেটিং ৫ এর মধ্যে ${BN_NUMBER.format(item.rating)}`}
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={cn(
                  "size-4",
                  star <= item.rating
                    ? "fill-warning text-warning"
                    : "text-border",
                )}
                aria-hidden="true"
              />
            ))}
            <span className="ml-1.5 text-xs font-medium text-muted-foreground">
              {BN_NUMBER.format(item.rating)}/৫
            </span>
          </div>
        </div>

        <time
          dateTime={item.updatedAt}
          className="text-xs text-muted-foreground"
        >
          {date.format(new Date(item.updatedAt))}
        </time>
      </div>

      <p className="text-sm leading-relaxed text-foreground">{item.comment}</p>

      {item.rejectionFeedback ? (
        <p className="rounded-lg bg-status-rejected-bg px-3 py-2 text-xs text-status-rejected">
          মডারেটরের মন্তব্য: {item.rejectionFeedback.reason}
        </p>
      ) : null}

      <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setIsEditing((prev) => !prev)}
          className="min-h-9 gap-1.5 rounded-lg text-primary"
        >
          {isEditing ? (
            <>
              <X className="size-3.5" aria-hidden="true" />
              বন্ধ করুন
            </>
          ) : (
            <>
              <Pencil className="size-3.5" aria-hidden="true" />
              সম্পাদনা
            </>
          )}
        </Button>

        <form action={withdraw} ref={withdrawForm}>
          <input name="id" type="hidden" value={item.id} />
          <ConfirmActionDialog
            trigger={
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={removing || editing}
                className="min-h-9 gap-1.5 rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                সরান
              </Button>
            }
            title="রিভিউ সরান"
            description="এই রিভিউটি সরিয়ে ফেলতে চান?"
            confirmLabel="নিশ্চিত করুন"
            variant="destructive"
            onConfirm={() => withdrawForm.current?.requestSubmit()}
          />
        </form>
      </div>

      <FormAlert state={remove} />

      {isEditing ? (
        <ActionForm
          action={update}
          state={edit}
          className="space-y-3 rounded-lg border border-border bg-muted/40 p-3.5"
        >
          <input name="id" type="hidden" value={item.id} />
          <FormSelect
            id={`review-rating-${item.id}`}
            label="রেটিং"
            name="rating"
            placeholder="১ থেকে ৫ স্টার বাছুন"
            options={Object.entries(STAR_LABELS).map(([value, label]) => ({
              value,
              label,
            }))}
            required
            defaultValue={edit.inputs?.rating ?? String(item.rating)}
            error={edit.errors?.rating}
          />
          <FormInput
            id={`review-context-${item.id}`}
            label="কোন সেবার অভিজ্ঞতা (ঐচ্ছিক)"
            name="visitContext"
            maxLength={160}
            placeholder="যেমন: ডাক্তার দেখানো, রক্ত পরীক্ষা"
            defaultValue={edit.inputs?.visitContext ?? item.visitContext ?? ""}
            error={edit.errors?.visitContext}
          />
          <FormTextarea
            id={`review-comment-${item.id}`}
            label="মন্তব্য"
            name="comment"
            maxLength={1000}
            placeholder="যেমন: কতক্ষণ অপেক্ষা করতে হয়েছে, ব্যবহার কেমন ছিল"
            required
            defaultValue={edit.inputs?.comment ?? item.comment}
            error={edit.errors?.comment}
          />
          <FormAlert state={edit} />
          <SubmitButton
            label="পরিবর্তন জমা দিন"
            pendingLabel="জমা হচ্ছে…"
            pending={editing || removing}
            className="min-h-10 rounded-lg"
          />
        </ActionForm>
      ) : null}
    </article>
  )
}
