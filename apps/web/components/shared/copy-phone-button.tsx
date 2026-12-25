"use client"

import { useState } from "react"
import { Check, Copy } from "lucide-react"

import { cn } from "cn"

type CopyPhoneButtonProps = {
  readonly phone: string
  readonly className?: string
  readonly label?: string
}

export function CopyPhoneButton({
  phone,
  className,
  label = "নম্বর কপি করুন",
}: CopyPhoneButtonProps) {
  const [copied, setCopied] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(phone)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? "নম্বর কপি হয়েছে" : label}
      className={cn(
        "inline-flex min-h-9 items-center gap-1 rounded-md border border-border bg-background px-2.5 text-xs font-medium transition-colors hover:border-action/40 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        copied
          ? "border-action/40 bg-accent text-primary"
          : "text-muted-foreground hover:text-primary",
        className,
      )}
    >
      {copied ? (
        <>
          <Check className="size-3.5 text-action" aria-hidden="true" />
          <span aria-live="polite">কপি হয়েছে</span>
        </>
      ) : (
        <>
          <Copy className="size-3.5" aria-hidden="true" />
          <span>কপি</span>
        </>
      )}
    </button>
  )
}
