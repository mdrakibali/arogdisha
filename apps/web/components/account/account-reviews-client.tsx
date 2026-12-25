"use client"

import { useActionState, useRef, useState } from "react"
import { MessageSquareText, Pencil, Star, Trash2, X } from "lucide-react"
import type { MyReviewItem } from "@arogdisha/contracts"

import { cn } from "cn"
import { deleteReviewAction, updateReviewAction } from "@/actions/review.action"
import { ConfirmActionDialog } from "@arogdisha/ui/components/common/confirm-action-dialog"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { createInitialFormState } from "@arogdisha/ui/lib/form-data"
import { Button } from "@arogdisha/ui/components/ui/button"

const reviewStatus = {
  PENDING: {
    label: "পর্যালোচনাধীন",
    className: "bg-status-pending-bg text-status-pending",
  },
  APPROVED: {
    label: "অনুমোদিত",
    className: "bg-status-verified-bg text-status-verified",
  },
  REJECTED: {
    label: "প্রত্যাখ্যাত",
    className: "bg-status-rejected-bg text-status-rejected",
  },
} satisfies Record<MyReviewItem["status"], { label: string; className: string }>

const targetLabel = {
  doctor: "ডাক্তার",
  clinic_diagnostic: "ক্লিনিক",
  blood_bank: "ব্লাড ব্যাংক",
}

function AccountReview({ item }: { item: MyReviewItem }) {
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
  const status = reviewStatus[item.status]

  return (
    <article className="space-y-3 rounded-xl border border-border bg-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-semibold text-primary">
              {targetLabel[item.targetType]}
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
            aria-label={`রেটিং ${item.rating} এর মধ্যে ৫`}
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
              {new Intl.NumberFormat("bn-BD").format(item.rating)}/৫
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
        <form
          action={update}
          className="space-y-3 rounded-lg border border-border bg-muted/40 p-3.5"
        >
          <input name="id" type="hidden" value={item.id} />
          <FormInput
            label="রেটিং (১ থেকে ৫)"
            name="rating"
            type="number"
            min={1}
            max={5}
            required
            defaultValue={edit.inputs?.rating ?? item.rating}
            error={edit.errors?.rating}
          />
          <FormInput
            label="সেবার অভিজ্ঞতা"
            name="visitContext"
            maxLength={160}
            defaultValue={edit.inputs?.visitContext ?? item.visitContext ?? ""}
            error={edit.errors?.visitContext}
          />
          <FormTextarea
            label="মন্তব্য"
            name="comment"
            minLength={10}
            maxLength={1000}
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
        </form>
      ) : null}
    </article>
  )
}

export function AccountReviewsClient({
  items,
}: {
  items: readonly MyReviewItem[]
}) {
  if (!items.length) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card p-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <MessageSquareText className="size-6" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="text-base font-semibold text-primary">
            এখনো কোনো রিভিউ নেই
          </p>
          <p className="text-sm text-muted-foreground">
            ডাক্তার বা ক্লিনিক প্রোফাইল থেকে আপনার অভিজ্ঞতা শেয়ার করুন।
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3 sm:space-y-4">
      {items.map((item) => (
        <AccountReview key={item.id} item={item} />
      ))}
    </div>
  )
}
