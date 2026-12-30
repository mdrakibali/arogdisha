"use client"

import { useState } from "react"
import type { AccountStatus, AdminUserSummary } from "@arogdisha/contracts"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@arogdisha/ui/components/ui/alert-dialog"

import { changeUserStatus } from "@/actions/users.action"
import type { AdminActionState } from "@/lib/admin-action"
import { statusBadge } from "@/lib/admin-display"

/** Asks for a reason, then changes the account status. Mount it per change. */
export function UserStatusDialog({
  user,
  nextStatus,
  onClose,
}: {
  user: AdminUserSummary
  nextStatus: AccountStatus
  /** Receives the message to show when the change was saved. */
  onClose: (message?: string) => void
}) {
  const [reason, setReason] = useState("")
  const [result, setResult] = useState<AdminActionState>()
  const [pending, setPending] = useState(false)

  async function confirm() {
    setPending(true)
    const next = await changeUserStatus(user.id, { status: nextStatus, reason })
    setPending(false)
    if (next.status === "success") onClose(next.message)
    else setResult(next)
  }

  return (
    <AlertDialog
      open
      onOpenChange={(open) => {
        if (!open && !pending) onClose()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="text-lg font-bold text-primary">
            {`${user.name}-কে "${statusBadge(nextStatus).label}" করতে চান?`}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-muted-foreground">
            এই পরিবর্তন ও তার কারণ অডিট লগে থাকবে।
          </AlertDialogDescription>
        </AlertDialogHeader>

        <FormTextarea
          id="status-reason"
          label="কারণ"
          required
          rows={2}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder={
            nextStatus === "ACTIVE"
              ? "যেমন: তদন্তে কোনো সমস্যা পাওয়া যায়নি"
              : "যেমন: বারবার ভুল তথ্য পাঠিয়েছেন"
          }
          error={result?.errors?.reason}
        />

        {result?.message && !result.errors ? (
          <p role="alert" className="text-sm text-destructive">
            {result.message}
          </p>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>বাতিল করুন</AlertDialogCancel>
          <AlertDialogAction
            variant={nextStatus === "ACTIVE" ? "action" : "destructive"}
            disabled={pending}
            onClick={(event) => {
              event.preventDefault()
              void confirm()
            }}
          >
            {pending ? "সংরক্ষণ হচ্ছে..." : "নিশ্চিত করুন"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
