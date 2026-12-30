"use client"

import { useState } from "react"
import type { ReviewTargetType } from "@arogdisha/contracts"

import { ReviewSubmissionForm } from "@/components/shared/review-submission-form"
import { Button } from "@arogdisha/ui/components/ui/button"

export function ReviewFormToggle({
  type,
  id,
}: {
  type: ReviewTargetType
  id: string
}) {
  const [open, setOpen] = useState(false)
  return open ? (
    <ReviewSubmissionForm
      targetId={id}
      targetType={type}
      onClose={() => setOpen(false)}
    />
  ) : (
    <Button
      variant="action"
      size="lg"
      className="w-fit"
      onClick={() => setOpen(true)}
    >
      রিভিউ লিখুন
    </Button>
  )
}
