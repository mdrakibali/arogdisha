"use client"

import { useState } from "react"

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
import { Label } from "@arogdisha/ui/components/ui/label"
import { Textarea } from "@arogdisha/ui/components/ui/textarea"

type AdminArchiveDialogProps = {
  readonly open: boolean
  readonly targetName: string | null
  readonly onOpenChange: (open: boolean) => void
  readonly onConfirm: (reason: string) => void
}

export function AdminArchiveDialog({
  open,
  targetName,
  onOpenChange,
  onConfirm,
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

        <div className="space-y-1.5">
          <Label htmlFor="archive-reason">কারণ (ঐচ্ছিক)</Label>
          <Textarea
            id="archive-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            placeholder="যেমন: ডুপ্লিকেট এন্ট্রি বা প্রতিষ্ঠানটি বন্ধ হয়েছে"
          />
        </div>

        <AlertDialogFooter>
          <AlertDialogCancel>বাতিল</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              onConfirm(reason)
              setReason("")
            }}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            হ্যাঁ, আর্কাইভ করুন
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
