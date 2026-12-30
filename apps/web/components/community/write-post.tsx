"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Droplets, Megaphone, MessageCircleQuestion } from "lucide-react"
import type { CommunityPost, PostKind, UpazilaItem } from "@arogdisha/contracts"

import { MyMark } from "@/components/community/my-mark"
import { PostComposer } from "@/components/community/post-composer"
import { useAccountName } from "@/components/shared/account-provider"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@arogdisha/ui/components/ui/dialog"

const SHORTCUTS = [
  { kind: "QUESTION", label: "প্রশ্ন", icon: MessageCircleQuestion },
  { kind: "BLOOD", label: "রক্ত চাই", icon: Droplets },
  { kind: "NOTICE", label: "খবর", icon: Megaphone },
] as const

/** The box on top of the feed. Writing happens in a window over the feed. */
export function WritePost({
  kind,
  startWriting,
  upazilas,
  onPosted,
}: {
  readonly kind: PostKind
  readonly startWriting: boolean
  readonly upazilas: readonly UpazilaItem[]
  readonly onPosted: (post: CommunityPost) => void
}) {
  const name = useAccountName()
  const router = useRouter()
  const [writing, setWriting] = useState<PostKind | null>(
    startWriting && name !== null ? kind : null,
  )

  // The + of the bottom bar asks again while this page is already open.
  const [asked, setAsked] = useState(startWriting)
  if (startWriting !== asked) {
    setAsked(startWriting)
    if (startWriting && name !== null) setWriting(kind)
  }

  function close() {
    setWriting(null)
    if (startWriting) router.replace("/community", { scroll: false })
  }

  function write(next: PostKind) {
    if (name === null)
      router.push(
        `/login?next=${encodeURIComponent(`/community?kind=${next}&write=1`)}`,
      )
    else setWriting(next)
  }

  return (
    <div className="rounded-xl border border-border bg-card px-4 pt-4 sm:px-5">
      <div className="flex items-center gap-3">
        <MyMark />
        <button
          type="button"
          onClick={() => write(kind)}
          className="min-h-12 flex-1 rounded-full bg-muted px-4 text-left text-base text-muted-foreground transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none"
        >
          কী জানতে বা জানাতে চান?
        </button>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-1 border-t border-border py-1">
        {SHORTCUTS.map(({ kind: shortcut, label, icon: Icon }) => (
          <Button
            key={shortcut}
            type="button"
            variant="ghost"
            onClick={() => write(shortcut)}
            className="gap-2 px-1 text-base font-medium text-muted-foreground"
          >
            <Icon
              className={
                shortcut === "BLOOD"
                  ? "size-5 text-destructive"
                  : "size-5 text-action"
              }
              aria-hidden="true"
            />
            {label}
          </Button>
        ))}
      </div>
      <Dialog
        open={writing !== null}
        onOpenChange={(open) => {
          if (!open) close()
        }}
      >
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-primary">
              নতুন পোস্ট
            </DialogTitle>
          </DialogHeader>
          {writing ? (
            <PostComposer
              initialKind={writing}
              upazilas={upazilas}
              onPosted={(post) => {
                onPosted(post)
                close()
              }}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
