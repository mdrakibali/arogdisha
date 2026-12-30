"use client"

import { useState } from "react"

import type { AdminArchiveDialogProps } from "@/types/admin.type"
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
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"

export function AdminArchiveDialog({
  open,
  targetName,
  onOpenChange,
  onConfirm,
  pending,
  error,
}: AdminArchiveDialogProps) {
  const [reason, setReason] = useState("")

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) setReason("")
        onOpenChange(nextOpen)
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>রেকর্ডটি আর্কাইভ বা মুছে ফেলবেন?</AlertDialogTitle>
          <AlertDialogDescription>
            {targetName
              ? `"${targetName}" পাবলিক ডিরেক্টরি থেকে সরিয়ে আর্কাইভ করা হবে এবং অডিট লগে সংরক্ষিত থাকবে।`
              : "এই রেকর্ডটি আর্কাইভ করা হবে।"}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <FormTextarea
          id="archive-reason"
          label="কারণ (ঐচ্ছিক)"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={2}
          placeholder="যেমন: ডুপ্লিকেট এন্ট্রি বা প্রতিষ্ঠানটি বন্ধ হয়েছে"
          error={error}
        />
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>বাতিল</AlertDialogCancel>
          <AlertDialogAction
            disabled={pending}
            onClick={(event) => {
              event.preventDefault()
              onConfirm(reason)
            }}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {pending ? "আর্কাইভ হচ্ছে..." : "হ্যাঁ, আর্কাইভ করুন"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
