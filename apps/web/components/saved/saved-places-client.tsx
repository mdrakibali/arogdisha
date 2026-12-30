"use client"

import { useState } from "react"
import Link from "next/link"
import { Phone, Trash2 } from "lucide-react"
import type { SavedItem } from "@arogdisha/contracts"

import { useSignedIn } from "@/components/shared/account-provider"
import { EmptyState } from "@/components/shared/empty-state"
import { LinkButton } from "@/components/shared/link-button"
import {
  loadSavedItems,
  removeItem,
  useSavedItems,
} from "@/hooks/use-saved-items"
import { savedItemPath } from "@/lib/nearby"
import { phoneHref } from "@/lib/public-display"
import { socialErrorMessage } from "@/lib/social-client"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Skeleton } from "@arogdisha/ui/components/ui/skeleton"

export function SavedPlacesClient() {
  return (
    <section aria-label="সেভ করা তালিকা" className="py-7 sm:py-10">
      <div className="container">
        <SavedPlaces />
      </div>
    </section>
  )
}

function SavedPlaces() {
  const signedIn = useSignedIn()
  const { status, items } = useSavedItems()

  if (!signedIn)
    return (
      <EmptyState
        illustration="spot-locked"
        title="তালিকা দেখতে লগইন করুন"
        description="সেভ করা তথ্য আপনার অ্যাকাউন্টে থাকে, তাই ফোন বদলালেও হারায় না।"
      >
        <LinkButton href="/login?next=/saved" variant="action" size="lg">
          লগইন করুন
        </LinkButton>
      </EmptyState>
    )
  if (status === "loading")
    return (
      <div className="space-y-3" role="status" aria-label="তালিকা আসছে">
        <Skeleton className="h-20 rounded-xl" />
        <Skeleton className="h-20 rounded-xl" />
      </div>
    )
  if (status === "error" && items.length === 0)
    return (
      <EmptyState
        illustration="spot-error"
        title="তালিকা আনা যায়নি"
        description="ইন্টারনেট দেখে আবার চেষ্টা করুন।"
      >
        <Button variant="action" size="lg" onClick={() => loadSavedItems()}>
          আবার চেষ্টা করুন
        </Button>
      </EmptyState>
    )
  if (items.length === 0)
    return (
      <EmptyState
        title="এখনো কিছু সেভ করেননি"
        description="ডাক্তার বা ক্লিনিকের পাতায় “সেভ করুন” চাপলে এখানে জমা হবে। পরের বার আর খুঁজতে হবে না।"
      >
        <LinkButton href="/doctors" variant="action" size="lg">
          ডাক্তার খুঁজুন
        </LinkButton>
      </EmptyState>
    )
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <SavedRow key={item.entityId} item={item} />
      ))}
    </ul>
  )
}

function SavedRow({ item }: { readonly item: SavedItem }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const dial = phoneHref(item.phone)

  async function remove() {
    setBusy(true)
    setError(null)
    try {
      await removeItem(item)
    } catch (cause) {
      setError(socialErrorMessage(cause))
      setBusy(false)
    }
  }

  return (
    <li className="space-y-2 rounded-xl border border-border bg-card p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-0.5">
          <h2 className="text-lg font-semibold text-primary">
            <Link
              href={savedItemPath(item)}
              className="hover:text-action hover:underline"
            >
              {item.title}
            </Link>
          </h2>
          {item.detail ? (
            <p className="text-sm text-muted-foreground">{item.detail}</p>
          ) : null}
        </div>
        <div className="flex shrink-0 gap-2">
          {dial ? (
            <LinkButton
              href={dial}
              variant="action"
              className="min-h-11 flex-1 gap-1.5 rounded-lg px-5"
            >
              <Phone className="size-4" aria-hidden="true" />
              কল করুন
            </LinkButton>
          ) : null}
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={remove}
            aria-label={`${item.title}: তালিকা থেকে সরান`}
            className="min-h-11 gap-1.5 rounded-lg text-muted-foreground"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            সরান
          </Button>
        </div>
      </div>
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </li>
  )
}
