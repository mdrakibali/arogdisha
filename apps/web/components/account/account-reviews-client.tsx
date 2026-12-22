"use client"

import { ConfirmActionDialog } from "@arogdisha/ui/components/common/confirm-action-dialog"
import { Button } from "@arogdisha/ui/components/ui/button"

import { useActionState, useRef } from "react"
import type { MyReviewItem } from "@arogdisha/contracts"

import { deleteReviewAction, updateReviewAction } from "@/actions/review.action"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { createInitialFormState } from "@arogdisha/ui/lib/form-data"

const reviewStatus = {
  PENDING: "পর্যালোচনাধীন",
  APPROVED: "অনুমোদিত",
  REJECTED: "প্রত্যাখ্যাত",
} satisfies Record<MyReviewItem["status"], string>

const targetLabel = {
  doctor: "ডাক্তার",
  clinic_diagnostic: "ক্লিনিক",
  blood_bank: "ব্লাড ব্যাংক",
}

function AccountReview({ item }: { item: MyReviewItem }) {
  const withdrawForm = useRef<HTMLFormElement>(null)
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
  return (
    <article className="space-y-3 rounded-xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-primary">
          {targetLabel[item.targetType]} · {reviewStatus[item.status]}
        </h2>
        <time dateTime={item.updatedAt}>
          {date.format(new Date(item.updatedAt))}
        </time>
      </div>
      <p>{new Intl.NumberFormat("bn-BD").format(item.rating)} / ৫</p>
      <p>{item.comment}</p>
      {item.rejectionFeedback ? (
        <p className="text-muted-foreground">{item.rejectionFeedback.reason}</p>
      ) : null}
      <details>
        <summary className="cursor-pointer text-action">রিভিউ সম্পাদনা</summary>
        <form action={update} className="mt-3 space-y-3">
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
          />
        </form>
      </details>
      <form action={withdraw} ref={withdrawForm} className="space-y-3">
        <input name="id" type="hidden" value={item.id} />
        <FormAlert state={remove} />
        <ConfirmActionDialog
          trigger={
            <Button
              type="button"
              variant="destructive"
              disabled={removing || editing}
            >
              রিভিউ সরান
            </Button>
          }
          title="রিভিউ সরান"
          description="এই রিভিউটি সরিয়ে ফেলতে চান?"
          confirmLabel="নিশ্চিত করুন"
          variant="destructive"
          onConfirm={() => withdrawForm.current?.requestSubmit()}
        />
      </form>
    </article>
  )
}

export function AccountReviewsClient({
  items,
}: {
  items: readonly MyReviewItem[]
}) {
  return items.length ? (
    <div className="space-y-4">
      {items.map((item) => (
        <AccountReview key={item.id} item={item} />
      ))}
    </div>
  ) : (
    <p className="rounded-xl border border-border bg-card p-5">
      এই পৃষ্ঠায় কোনো রিভিউ নেই।
    </p>
  )
}
