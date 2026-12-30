"use client"

import { useState } from "react"
import { Check, Share2 } from "lucide-react"
import { cn } from "cn"

import { Button } from "@arogdisha/ui/components/ui/button"

/** Opens the phone's share sheet (WhatsApp, Messenger), or copies the link. */
export function ShareButton({
  title,
  path,
  label = "শেয়ার করুন",
  variant = "outline",
  className,
}: {
  readonly title: string
  readonly path: string
  readonly label?: string
  readonly variant?: "outline" | "ghost"
  readonly className?: string
}) {
  const [copied, setCopied] = useState(false)

  async function share() {
    const url = new URL(path, window.location.origin).href
    try {
      if ("share" in navigator) {
        await navigator.share({ title, url })
        return
      }
      await window.navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Closing the share sheet also lands here, and needs no message.
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      onClick={share}
      className={cn("gap-2 text-primary", className)}
    >
      {copied ? (
        <Check className="size-4 text-action" aria-hidden="true" />
      ) : (
        <Share2 className="size-4" aria-hidden="true" />
      )}
      <span aria-live="polite">{copied ? "কপি হয়েছে" : label}</span>
    </Button>
  )
}
