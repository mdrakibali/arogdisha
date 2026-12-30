import { MapPin } from "lucide-react"

import type { FoundPlace } from "../../lib/place-search"
import { Button } from "../ui/button"
import { Skeleton } from "../ui/skeleton"

type PlaceResultsProps = {
  readonly places: readonly FoundPlace[] | "searching" | "failed"
  readonly onChoose: (place: FoundPlace) => void
  readonly onRetry: () => void
}

/** What the search under a map field found, or what to do instead. */
export function PlaceResults({ places, onChoose, onRetry }: PlaceResultsProps) {
  return (
    <div
      aria-live="polite"
      aria-busy={places === "searching"}
      className="overflow-hidden rounded-xl border border-border bg-background"
    >
      {places === "searching" ? (
        <div role="status" className="divide-y divide-border">
          <span className="sr-only">জায়গা খোঁজা হচ্ছে</span>
          {["w-3/5", "w-2/5", "w-1/2"].map((width) => (
            <div key={width} className="flex min-h-14 items-center gap-3 px-4">
              <Skeleton className="size-5 shrink-0 rounded-full bg-accent motion-reduce:animate-none" />
              <div className="flex-1 space-y-2 py-2.5">
                <Skeleton
                  className={`h-4 bg-accent motion-reduce:animate-none ${width}`}
                />
                <Skeleton className="h-3 w-1/3 bg-accent motion-reduce:animate-none" />
              </div>
            </div>
          ))}
        </div>
      ) : places === "failed" ? (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
          <p className="text-base text-muted-foreground">
            এখন খোঁজা যাচ্ছে না। আবার চেষ্টা করুন, বা ম্যাপ খুলে জায়গায় চাপুন।
          </p>
          <Button type="button" variant="outline" size="lg" onClick={onRetry}>
            আবার খুঁজুন
          </Button>
        </div>
      ) : places.length ? (
        <ul className="divide-y divide-border">
          {places.map((place) => (
            <li key={place.id}>
              <button
                type="button"
                onClick={() => onChoose(place)}
                className="flex min-h-12 w-full cursor-pointer items-start gap-3 px-4 py-2.5 text-left transition-colors outline-none hover:bg-muted focus-visible:bg-accent"
              >
                <MapPin
                  className="mt-0.5 size-5 shrink-0 text-action"
                  aria-hidden="true"
                />
                <span className="min-w-0">
                  <span className="block text-base leading-snug font-medium text-foreground">
                    {place.name}
                  </span>
                  {place.detail ? (
                    <span className="block text-sm text-muted-foreground">
                      {place.detail}
                    </span>
                  ) : null}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-4 py-3 text-base text-muted-foreground">
          এই নামে পাওয়া যায়নি। কাছের বাজার বা রাস্তার নাম লিখুন, তারপর ম্যাপে ঠিক
          জায়গায় চাপুন।
        </p>
      )}
    </div>
  )
}
