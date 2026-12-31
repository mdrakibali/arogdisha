"use client"

import { AlertCircle, CheckCircle2 } from "lucide-react"

import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@arogdisha/ui/components/ui/dialog"

type FeedbackDialogProps = {
  readonly open: boolean
  readonly onOpenChange: (open: boolean) => void
  readonly variant?: "success" | "error"
  readonly title: string
  readonly description: string
  readonly confirmLabel?: string
}

/** Clean modal feedback for completed actions such as reporting a post or comment. */
export function FeedbackDialog({
  open,
  onOpenChange,
  variant = "success",
  title,
  description,
  confirmLabel = "ঠিক আছে",
}: FeedbackDialogProps) {
  const isError = variant === "error"
  const Icon = isError ? AlertCircle : CheckCircle2

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader className="items-center text-center sm:text-center">
          <span
            className={
              isError
                ? "mb-1 flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive"
                : "mb-1 flex size-12 items-center justify-center rounded-full bg-accent text-action"
            }
          >
            <Icon className="size-6" aria-hidden="true" />
          </span>
          <DialogTitle className="text-xl font-bold text-primary">
            {title}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="sm:justify-center">
          <Button
            type="button"
            variant={isError ? "outline" : "action"}
            className="min-h-11 w-full rounded-xl sm:w-auto sm:min-w-32"
            onClick={() => onOpenChange(false)}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
