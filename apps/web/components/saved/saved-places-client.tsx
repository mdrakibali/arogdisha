"use client"

import Link from "next/link"
import { Phone, Trash2 } from "lucide-react"

import { LinkButton } from "@/components/shared/link-button"
import { EmptyState } from "@/components/shared/empty-state"
import { useSavedPlaces } from "@/hooks/use-saved-places"
import { phoneHref } from "@/lib/public-display"
import { toggleSavedPlace } from "@/lib/saved-places"
import { Button } from "@arogdisha/ui/components/ui/button"

export function SavedPlacesClient() {
  const places = useSavedPlaces()
  return (
    <section aria-label="সেভ করা তালিকা" className="py-7 sm:py-10">
      <div className="container">
        {places.length ? (
          <ul className="space-y-3">
            {places.map((place) => {
              const dial = phoneHref(place.phone)
              return (
                <li
                  key={place.href}
                  className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-0.5">
                    <h2 className="text-lg font-semibold text-primary">
                      <Link
                        href={place.href}
                        className="hover:text-action hover:underline"
                      >
                        {place.title}
                      </Link>
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {place.detail}
                    </p>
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
                      onClick={() => toggleSavedPlace(place)}
                      aria-label={`${place.title}: তালিকা থেকে সরান`}
                      className="min-h-11 gap-1.5 rounded-lg text-muted-foreground"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                      সরান
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
        ) : (
          <EmptyState
            title="এখনো কিছু সেভ করেননি"
            description="ডাক্তার বা ক্লিনিকের পাতায় “সেভ করুন” চাপলে এখানে জমা হবে। পরের বার আর খুঁজতে হবে না।"
          >
            <LinkButton href="/doctors" variant="action" size="lg">
              ডাক্তার খুঁজুন
            </LinkButton>
          </EmptyState>
        )}
      </div>
    </section>
  )
}
