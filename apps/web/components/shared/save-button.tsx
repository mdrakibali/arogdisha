"use client"

import { useState } from "react"
import Link from "next/link"
import { Bookmark } from "lucide-react"
import { cn } from "cn"
import type { SavedItemInput } from "@arogdisha/contracts"

import { useSignedIn } from "@/components/shared/account-provider"
import { removeItem, saveItem, useSavedItems } from "@/hooks/use-saved-items"
import { socialErrorMessage } from "@/lib/social-client"
import { Button } from "@arogdisha/ui/components/ui/button"

type SaveButtonProps = {
  readonly item: SavedItemInput
  readonly path: string
}

const look = "min-h-11 w-full gap-2 rounded-lg bg-background text-primary"

export function SaveButton({ item, path }: SaveButtonProps) {
  const signedIn = useSignedIn()
  const { items } = useSavedItems()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const saved = items.some(
    ({ entityType, entityId }) =>
      entityType === item.entityType && entityId === item.entityId,
  )

  if (!signedIn)
    return (
      <Button
        variant="outline"
        size="lg"
        className={look}
        render={<Link href={`/login?next=${encodeURIComponent(path)}`} />}
      >
        <Bookmark className="size-4" aria-hidden="true" />
        সেভ করুন
      </Button>
    )

  async function toggle() {
    setBusy(true)
    setError(null)
    try {
      await (saved ? removeItem(item) : saveItem(item))
    } catch (cause) {
      setError(socialErrorMessage(cause))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <Button
        type="button"
        variant="outline"
        size="lg"
        aria-pressed={saved}
        disabled={busy}
        onClick={toggle}
        className={look}
      >
        <Bookmark
          className={cn("size-4", saved && "fill-current text-action")}
          aria-hidden="true"
        />
        {saved ? "সেভ করা আছে" : "সেভ করুন"}
      </Button>
      {error ? (
        <p role="alert" className="mt-1.5 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  )
}
