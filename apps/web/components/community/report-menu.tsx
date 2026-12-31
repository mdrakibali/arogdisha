"use client"

import { useState } from "react"
import { Flag, MoreHorizontal, Trash2 } from "lucide-react"
import type { CommunityReportInput } from "@arogdisha/contracts"

import { FeedbackDialog } from "@/components/shared/feedback-dialog"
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

type ModalNotice = {
  readonly variant: "success" | "error"
  readonly title: string
  readonly description: string
}

/** Own writing can be deleted. Others' writing can be reported. */
export function ReportMenu({ target, isMine, onDelete }: ReportMenuProps) {
  const [notice, setNotice] = useState<ModalNotice | null>(null)
  const [asking, setAsking] = useState(false)

  async function run(
    task: () => Promise<unknown>,
    onSuccess: ModalNotice | null,
  ) {
    try {
      await task()
      if (onSuccess) setNotice(onSuccess)
    } catch (error) {
      setNotice({
        variant: "error",
        title: "কাজটি সম্পন্ন হয়নি",
        description: socialErrorMessage(error),
      })
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="আরও"
              className="size-11 shrink-0 rounded-full text-muted-foreground"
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
                    {
                      variant: "success",
                      title: "ধন্যবাদ, রিপোর্ট পাওয়া গেছে",
                      description: `আপনার রিপোর্টটি জমা হয়েছে। আমাদের টিম এটি যাচাই করবে; তিনজন রিপোর্ট করলে ${target.targetType === "post" ? "পোস্টটি" : "কমেন্টটি"} নিজে থেকেই লুকিয়ে রাখা হয়।`,
                    },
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

      <FeedbackDialog
        open={notice !== null}
        onOpenChange={(open) => {
          if (!open) setNotice(null)
        }}
        variant={notice?.variant}
        title={notice?.title ?? ""}
        description={notice?.description ?? ""}
      />
    </>
  )
}
