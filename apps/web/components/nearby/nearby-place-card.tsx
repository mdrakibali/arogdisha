import Link from "next/link"
import { Navigation, Phone } from "lucide-react"
import { geoPointOf } from "@arogdisha/utils"

import { FacilityIcon } from "@/components/map/facility-icon"
import { directionsLink } from "@/lib/directions-link"

import { LinkButton } from "@/components/shared/link-button"
import { distanceLabel, FACILITY_PATHS, type NearbyPlace } from "@/lib/nearby"
import { phoneHref } from "@/lib/public-display"

const CORRECTION_TYPES = {
  hospital: "hospital",
  clinic_diagnostic: "clinic",
  blood_bank: "blood-bank",
  pharmacy: "pharmacy",
} as const

export function NearbyPlaceCard({
  place,
  askForPoint = false,
}: {
  readonly place: NearbyPlace
  /** Ask the visitor to add the missing map point of this place. */
  readonly askForPoint?: boolean
}) {
  const { facility, km } = place
  const directions = directionsLink(facility)
  const dial = phoneHref(facility.phonePrimary)
  return (
    <li className="group relative flex flex-col gap-3.5 overflow-hidden rounded-2xl border border-border bg-card p-4 shadow-xs transition-all hover:border-action/50 hover:shadow-md has-[h3_a:focus-visible]:ring-3 has-[h3_a:focus-visible]:ring-ring sm:flex-row sm:items-center sm:gap-5 sm:p-5">
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1 bg-transparent transition-colors group-hover:bg-action"
      />
      <div className="flex min-w-0 flex-1 items-start gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-action/15 via-accent to-muted text-action ring-1 ring-action/15">
          <FacilityIcon type={facility.facilityType} className="size-7" />
        </span>
        <div className="min-w-0 space-y-1">
          <h3 className="text-lg font-bold leading-snug text-primary">
            <Link
              href={`${FACILITY_PATHS[facility.facilityType]}/${encodeURIComponent(facility.slug)}`}
              className="outline-none after:absolute after:inset-0 group-hover:text-action"
            >
              {facility.name}
            </Link>
          </h3>
          <p className="text-sm text-muted-foreground">
            {facility.upazilaName}
          </p>
          {km === null ? null : (
            <p className="inline-flex items-center rounded-full bg-accent px-2.5 py-0.5 text-sm font-semibold text-action">
              {distanceLabel(km)}
              <span className="ml-1 font-normal text-muted-foreground">
                দূরে
              </span>
            </p>
          )}
          {askForPoint && !geoPointOf(facility) ? (
            <Link
              href={`/corrections?type=${CORRECTION_TYPES[facility.facilityType]}&slug=${encodeURIComponent(facility.slug)}&field=googleMapsUrl`}
              className="relative z-10 inline-flex min-h-9 items-center text-sm font-medium text-action underline"
            >
              জায়গাটি চেনেন? ম্যাপে বসিয়ে দিন
            </Link>
          ) : null}
        </div>
      </div>
      {dial || directions ? (
        <div className="flex shrink-0 gap-2 border-t border-border/70 pt-3 sm:border-t-0 sm:pt-0">
          {dial ? (
            <LinkButton
              href={dial}
              variant="outline"
              className="relative z-10 min-h-11 flex-1 gap-1.5 rounded-xl text-primary"
              aria-label={`${facility.name}: কল করুন`}
            >
              <Phone className="size-4" aria-hidden="true" />
              কল
            </LinkButton>
          ) : null}
          {directions ? (
            <LinkButton
              {...directions}
              variant="action"
              className="relative z-10 min-h-11 flex-1 gap-1.5 rounded-xl"
              aria-label={`${facility.name}: পথ দেখুন`}
            >
              <Navigation className="size-4" aria-hidden="true" />
              পথ দেখুন
            </LinkButton>
          ) : null}
        </div>
      ) : null}
    </li>
  )
}
