"use client"

import Link from "next/link"
import { LoaderCircle, Navigation, Phone, X } from "lucide-react"
import type { PublicFacilityListItem } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"
import { cn } from "cn"

import { TurnIcon } from "@/components/map/turn-icon"
import { LinkButton } from "@/components/shared/link-button"
import type { Trip } from "@/hooks/use-trip"
import { clockLabel } from "@/lib/chamber-schedule"
import { distanceLabel, FACILITY_PATHS } from "@/lib/nearby"
import { phoneHref } from "@/lib/public-display"
import { TRAVEL_MODES } from "@/lib/route-directions"
import { Button } from "@arogdisha/ui/components/ui/button"

function minutesLabel(seconds: number) {
  const minutes = Math.max(1, Math.round(seconds / 60))
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return [
    hours ? `${toBengaliNumber(hours)} ঘণ্টা` : "",
    rest || !hours ? `${toBengaliNumber(rest)} মিনিট` : "",
  ]
    .filter(Boolean)
    .join(" ")
}

const arrivalLabel = (seconds: number) =>
  clockLabel(
    new Date(Date.now() + seconds * 1000).toLocaleTimeString("en-GB", {
      timeZone: "Asia/Dhaka",
    }),
  )

const LOCATION_PROBLEMS: Partial<Record<Trip["location"]["status"], string>> = {
  denied: "লোকেশনের অনুমতি বন্ধ আছে। ব্রাউজারের সেটিংস থেকে অনুমতি দিয়ে আবার চাপুন।",
  failed: "আপনার লোকেশন পাওয়া যায়নি। ফোনের লোকেশন চালু করে আবার চাপুন।",
}

export function TripPanel({
  place,
  trip,
  onClose,
}: {
  readonly place: PublicFacilityListItem
  readonly trip: Trip
  readonly onClose: () => void
}) {
  const { route, progress, status, location, mode, travelling, arrived } = trip
  const dial = phoneHref(place.phonePrimary)
  const busy = status === "loading" || location.status === "asking"
  const problem =
    status === "failed"
      ? "পথ বের করা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।"
      : LOCATION_PROBLEMS[location.status]

  return (
    <div className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="line-clamp-2 pt-1 text-lg font-bold leading-snug text-primary sm:text-xl">
            <Link
              href={`${FACILITY_PATHS[place.facilityType]}/${encodeURIComponent(place.slug)}`}
              className="hover:underline"
            >
              {place.name}
            </Link>
          </h2>
          <p className="text-sm text-muted-foreground">{place.upazilaName}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="এই জায়গা বন্ধ করুন"
          onClick={onClose}
          className="size-10 shrink-0 rounded-full"
        >
          <X className="size-5" aria-hidden="true" />
        </Button>
      </div>

      <div className="space-y-3 lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-6 lg:gap-y-3 lg:space-y-0">
        {travelling ? null : (
          <div
            role="group"
            aria-label="কীভাবে যাবেন"
            className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1"
          >
            {TRAVEL_MODES.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={mode === option.value}
                disabled={busy}
                onClick={() => void trip.show(option.value)}
                className={cn(
                  "min-h-11 cursor-pointer rounded-lg px-1 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-default sm:text-base",
                  mode === option.value
                    ? "bg-background text-primary shadow-xs"
                    : "text-muted-foreground hover:text-primary",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}

        {route ? (
          <p>
            <span className="text-2xl font-bold text-action">
              {distanceLabel(
                (progress?.remainingMeters ?? route.meters) / 1000,
              )}
            </span>{" "}
            <span className="text-base text-foreground">
              রাস্তা ধরে, প্রায়{" "}
              {minutesLabel(progress?.remainingSeconds ?? route.seconds)}
            </span>
            <span className="block text-sm text-muted-foreground">
              {`পৌঁছাতে আনুমানিক ${arrivalLabel(progress?.remainingSeconds ?? route.seconds)} বাজবে। যানজট ধরা নেই।`}
            </span>
          </p>
        ) : null}

        {problem && !busy ? (
          <p role="alert" className="text-base text-destructive lg:col-span-2">
            {problem}
          </p>
        ) : null}

        <div className="flex gap-2">
          {travelling ? (
            <Button
              type="button"
              variant={arrived ? "action" : "outline"}
              size="lg"
              onClick={trip.stop}
              className="min-h-12 flex-1 text-base"
            >
              {arrived ? "শেষ করুন" : "চলা থামান"}
            </Button>
          ) : (
            <Button
              type="button"
              variant="action"
              size="lg"
              disabled={busy}
              onClick={() => (route ? trip.start() : void trip.show())}
              className="min-h-12 flex-1 gap-2 text-base"
            >
              {busy ? (
                <LoaderCircle
                  className="size-5 motion-safe:animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <Navigation className="size-5" aria-hidden="true" />
              )}
              {busy ? "পথ খোঁজা হচ্ছে" : route ? "চলা শুরু" : "পথ দেখান"}
            </Button>
          )}
          {dial ? (
            <LinkButton
              href={dial}
              variant="outline"
              size="lg"
              aria-label={`${place.name}: কল করুন`}
              className="min-h-12 gap-2 px-5 text-base text-primary"
            >
              <Phone className="size-5" aria-hidden="true" />
              কল
            </LinkButton>
          ) : null}
        </div>

        {route && !travelling ? (
          <details className="rounded-xl border border-border">
            <summary className="cursor-pointer px-4 py-3 text-base font-semibold text-primary">
              কোথায় কোন দিকে ঘুরবেন
            </summary>
            <ol className="max-h-56 space-y-3 overflow-y-auto border-t border-border px-4 py-3">
              {route.steps.map((step, index) => (
                <li key={index} className="flex gap-3">
                  <TurnIcon
                    turn={step.turn}
                    className="mt-0.5 size-5 shrink-0 text-action"
                  />
                  <p className="text-base text-foreground">
                    {step.text}
                    {step.meters > 0
                      ? `, তারপর ${distanceLabel(step.meters / 1000)}`
                      : ""}
                    {step.road ? (
                      <span className="block text-sm text-muted-foreground">
                        {step.road}
                      </span>
                    ) : null}
                  </p>
                </li>
              ))}
            </ol>
          </details>
        ) : null}

        {route ? null : (
          <p className="text-sm text-muted-foreground lg:col-span-2">
            পথ বের করতে আপনার লোকেশন OpenStreetMap-এর পথ খোঁজার সেবায় পাঠানো হয়।
            আমরা তা জমা রাখি না।
          </p>
        )}
      </div>
    </div>
  )
}
