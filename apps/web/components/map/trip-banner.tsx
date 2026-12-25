import { LoaderCircle, Volume2, VolumeX } from "lucide-react"

import { TurnIcon } from "@/components/map/turn-icon"
import type { Trip } from "@/hooks/use-trip"
import { distanceLabel } from "@/lib/nearby"

/** The next turn, large enough to read at arm's length. */
export function TripBanner({ trip }: { readonly trip: Trip }) {
  const { progress, arrived, lost, status } = trip
  if (!progress) return null
  const { nextStep, metersToNext } = progress
  return (
    <div className="absolute inset-x-3 top-3 z-10 flex items-center gap-3.5 rounded-2xl bg-primary px-4 py-3 text-primary-foreground shadow-lg md:right-auto md:w-md">
      <div role="status" className="flex min-w-0 flex-1 items-center gap-3.5">
        {lost && !arrived ? (
          <>
            <LoaderCircle
              className="size-9 shrink-0 motion-safe:animate-spin"
              aria-hidden="true"
            />
            <p className="text-lg font-semibold">
              {status === "failed"
                ? "নতুন পথ পাওয়া যায়নি। ইন্টারনেট দেখুন।"
                : "পথ বদলে গেছে, নতুন পথ খুঁজছি"}
            </p>
          </>
        ) : (
          <>
            <TurnIcon
              turn={arrived ? "arrive" : nextStep.turn}
              className="size-9 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xl font-bold leading-snug">
                {arrived
                  ? "আপনি পৌঁছে গেছেন"
                  : nextStep.turn === "arrive"
                    ? `আর ${distanceLabel(metersToNext / 1000)}, তারপর গন্তব্য`
                    : `${distanceLabel(metersToNext / 1000)} পরে ${nextStep.text}`}
              </p>
              {!arrived && nextStep.road ? (
                <p className="truncate text-base text-primary-foreground/85">
                  {nextStep.road}
                </p>
              ) : null}
            </div>
          </>
        )}
      </div>
      <button
        type="button"
        aria-pressed={trip.spoken}
        aria-label="নির্দেশ মুখে শুনুন"
        onClick={trip.toggleSpoken}
        className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary-foreground/15 focus-visible:ring-3 focus-visible:ring-primary-foreground focus-visible:outline-none"
      >
        {trip.spoken ? (
          <Volume2 className="size-5" aria-hidden="true" />
        ) : (
          <VolumeX className="size-5" aria-hidden="true" />
        )}
      </button>
    </div>
  )
}
