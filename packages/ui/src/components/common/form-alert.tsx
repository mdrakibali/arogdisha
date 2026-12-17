import { cn } from "cn"
import { AlertCircle, CheckCircle2 } from "lucide-react"

import type { FormAlertProps } from "../../types/form.type"

export function FormAlert({
  variant,
  message,
  state,
  actionLabel,
  actionHref,
}: FormAlertProps) {
  const resolvedMessage = message ?? state?.message
  if (!resolvedMessage) return null

  const isSuccess =
    variant !== undefined ? variant === "success" : Boolean(state?.success)

  return (
    <div
      role={isSuccess ? "status" : "alert"}
      className={cn(
        "flex items-start gap-2.5 rounded-lg border px-3.5 py-3 text-sm",
        isSuccess
          ? "border-success/30 bg-accent text-primary"
          : "border-destructive/30 bg-destructive/10 text-destructive",
      )}
    >
      {isSuccess ? (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      ) : (
        <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      )}
      <div className="flex flex-col gap-1">
        <p className="font-medium">{resolvedMessage}</p>
        {actionLabel && actionHref ? (
          <a
            href={actionHref}
            className="inline-flex min-h-8 w-fit items-center rounded px-1 text-xs font-semibold underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {actionLabel}
          </a>
        ) : null}
      </div>
    </div>
  )
}
