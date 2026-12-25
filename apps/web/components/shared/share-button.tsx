"use client"

import { useState } from "react"
import { Check, Share2 } from "lucide-react"

import { Button } from "@arogdisha/ui/components/ui/button"

/** Opens the phone's share sheet (WhatsApp, Messenger), or copies the link. */
export function ShareButton({
  title,
  path,
}: {
  readonly title: string
  readonly path: string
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
      variant="outline"
      size="lg"
      onClick={share}
      className="min-h-11 gap-2 rounded-lg bg-background text-primary"
    >
      {copied ? (
        <Check className="size-4 text-action" aria-hidden="true" />
      ) : (
        <Share2 className="size-4" aria-hidden="true" />
      )}
      <span aria-live="polite">{copied ? "লিংক কপি হয়েছে" : "শেয়ার করুন"}</span>
    </Button>
  )
}
