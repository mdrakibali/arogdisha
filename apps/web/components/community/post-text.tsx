"use client"

import { useState } from "react"
import { cn } from "cn"

const LONG_TEXT = 280

/** Short text shows whole. Long text opens in place, without leaving the feed. */
export function PostText({
  text,
  full,
}: {
  readonly text: string
  readonly full: boolean
}) {
  const long = !full && (text.length > LONG_TEXT || text.split("\n").length > 6)
  const [open, setOpen] = useState(!long)
  return (
    <div>
      <p
        className={cn(
          "text-lg leading-relaxed whitespace-pre-line text-foreground [overflow-wrap:anywhere]",
          !open && "line-clamp-5",
        )}
      >
        {text}
      </p>
      {open ? null : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="relative z-10 min-h-11 text-base font-semibold text-action hover:underline"
        >
          আরও পড়ুন
        </button>
      )}
    </div>
  )
}
