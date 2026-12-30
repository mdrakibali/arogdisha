"use client"

import Link from "next/link"
import { ChevronRight, Phone } from "lucide-react"

import { LinkButton } from "@/components/shared/link-button"
import { useSavedItems } from "@/hooks/use-saved-items"
import { savedItemPath } from "@/lib/nearby"
import { phoneHref } from "@/lib/public-display"

const SHOWN = 6

/** A returning visitor finds their own doctors first. Others see nothing here. */
export function SavedStrip() {
  const { items } = useSavedItems()
  if (!items.length) return null
  return (
    <section aria-labelledby="saved-strip-heading" className="py-7 sm:py-10">
      <div className="container space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2
            id="saved-strip-heading"
            className="text-xl font-bold text-primary sm:text-2xl"
          >
            আপনার সেভ করা
          </h2>
          <Link
            href="/saved"
            className="inline-flex min-h-11 items-center gap-1 text-base font-semibold text-action hover:underline"
          >
            সব দেখুন
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.slice(0, SHOWN).map((item) => {
            const dial = phoneHref(item.phone)
            return (
              <li
                key={item.entityId}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card py-2.5 pr-2.5 pl-4"
              >
                <Link
                  href={savedItemPath(item)}
                  className="min-w-0 hover:underline"
                >
                  <span className="block truncate text-base font-semibold text-primary">
                    {item.title}
                  </span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {item.detail}
                  </span>
                </Link>
                {dial ? (
                  <LinkButton
                    href={dial}
                    variant="action"
                    size="icon"
                    aria-label={`${item.title}: কল করুন`}
                    className="size-11 shrink-0 rounded-full"
                  >
                    <Phone className="size-5" aria-hidden="true" />
                  </LinkButton>
                ) : null}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
