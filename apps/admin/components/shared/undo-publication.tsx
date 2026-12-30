"use client"

import { useState, useTransition } from "react"

import { undoPublication } from "@/actions/moderation.action"
import { ConfirmActionDialog } from "@arogdisha/ui/components/common/confirm-action-dialog"
import { Button } from "@arogdisha/ui/components/ui/button"

const TEXT = {
  contribution: {
    label: "আগেরটা ফেরান",
    title: "আগের তথ্য ফিরিয়ে আনবেন?",
    description: "এই বদলটি সরে যাবে এবং সাইটে আগের তথ্য দেখা যাবে।",
  },
  review: {
    label: "সরিয়ে ফেলুন",
    title: "রিভিউটি সরাবেন?",
    description: "রিভিউটি সাইট থেকে সরে যাবে এবং রেটিংয়ে গোনা হবে না।",
  },
}

/** Takes back what was published without an admin. */
export function UndoPublication(props: {
  readonly kind: keyof typeof TEXT
  readonly id: string
  /** The review's last change, so a newer one is not removed by mistake. */
  readonly updatedAt: string
}) {
  const { label, title, description } = TEXT[props.kind]
  const [pending, start] = useTransition()
  const [error, setError] = useState("")
  return (
    <span className="flex flex-1 flex-col gap-1 sm:flex-none">
      <ConfirmActionDialog
        trigger={
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending}
            className="min-h-10 rounded-lg text-destructive"
          >
            {label}
          </Button>
        }
        title={title}
        description={description}
        confirmLabel={`হ্যাঁ, ${label}`}
        variant="destructive"
        onConfirm={() =>
          start(async () => {
            const result = await undoPublication(props)
            setError(result.status === "error" ? (result.message ?? "") : "")
          })
        }
      />
      {error ? (
        <span role="alert" className="max-w-60 text-sm text-destructive">
          {error}
        </span>
      ) : null}
    </span>
  )
}
