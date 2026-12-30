"use client"

import { useState } from "react"
import { Flag, MoreHorizontal, Trash2 } from "lucide-react"
import type { CommunityReportInput } from "@arogdisha/contracts"

import { socialClient, socialErrorMessage } from "@/lib/social-client"
import { ConfirmActionDialog } from "@arogdisha/ui/components/common/confirm-action-dialog"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@arogdisha/ui/components/ui/dropdown-menu"

const REASONS: readonly {
  readonly value: CommunityReportInput["reason"]
  readonly label: string
}[] = [
  { value: "BROKER", label: "দালাল বা বিজ্ঞাপন" },
  { value: "WRONG", label: "ভুল বা বিপজ্জনক তথ্য" },
  { value: "ABUSE", label: "গালি বা অপমান" },
  { value: "PRIVATE", label: "কারও ব্যক্তিগত তথ্য" },
]

type ReportMenuProps = {
  readonly target: Omit<CommunityReportInput, "reason">
  readonly isMine: boolean
  readonly onDelete: () => Promise<unknown>
}

/** Own writing can be deleted. Others' writing can be reported. */
export function ReportMenu({ target, isMine, onDelete }: ReportMenuProps) {
  const [note, setNote] = useState<string | null>(null)
  const [asking, setAsking] = useState(false)

  async function run(task: () => Promise<unknown>, done: string | null) {
    try {
      await task()
      setNote(done)
    } catch (error) {
      setNote(socialErrorMessage(error))
    }
  }

  return (
    <div className="flex shrink-0 items-center gap-2">
      {note ? (
        <p role="status" className="max-w-48 text-sm text-muted-foreground">
          {note}
        </p>
      ) : null}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="আরও"
              className="size-11 rounded-full text-muted-foreground"
            />
          }
        >
          <MoreHorizontal className="size-5" aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          {isMine ? (
            <DropdownMenuItem
              onClick={() => setAsking(true)}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              মুছে ফেলুন
            </DropdownMenuItem>
          ) : (
            REASONS.map((reason) => (
              <DropdownMenuItem
                key={reason.value}
                onClick={() =>
                  run(
                    () =>
                      socialClient.report({ ...target, reason: reason.value }),
                    "রিপোর্ট করা হয়েছে। ধন্যবাদ।",
                  )
                }
              >
                <Flag className="size-4" aria-hidden="true" />
                রিপোর্ট: {reason.label}
              </DropdownMenuItem>
            ))
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmActionDialog
        open={asking}
        onOpenChange={setAsking}
        title={`${target.targetType === "post" ? "পোস্ট" : "কমেন্ট"} মুছবেন?`}
        description="একবার মুছলে আর ফেরানো যাবে না।"
        confirmLabel="মুছে ফেলুন"
        variant="destructive"
        onConfirm={() => run(onDelete, null)}
      />
    </div>
  )
}
