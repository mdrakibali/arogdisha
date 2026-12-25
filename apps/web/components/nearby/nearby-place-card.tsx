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
    <li className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:gap-5">
      <div className="flex min-w-0 flex-1 items-start gap-3.5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-action">
          <FacilityIcon type={facility.facilityType} className="size-6" />
        </span>
        <div className="min-w-0 space-y-0.5">
          <h3 className="text-lg font-semibold leading-snug text-primary">
            <Link
              href={`${FACILITY_PATHS[facility.facilityType]}/${encodeURIComponent(facility.slug)}`}
              className="hover:text-action hover:underline"
            >
              {facility.name}
            </Link>
          </h3>
          <p className="text-sm text-muted-foreground">
            {facility.upazilaName}
          </p>
          {km === null ? null : (
            <p className="text-base font-semibold text-action">
              {distanceLabel(km)}
              <span className="font-normal text-muted-foreground"> দূরে</span>
            </p>
          )}
          {askForPoint && !geoPointOf(facility) ? (
            <Link
              href={`/corrections?type=${CORRECTION_TYPES[facility.facilityType]}&slug=${encodeURIComponent(facility.slug)}&field=googleMapsUrl`}
              className="inline-flex min-h-9 items-center text-sm text-action underline"
            >
              জায়গাটি চেনেন? মানচিত্রে বসিয়ে দিন
            </Link>
          ) : null}
        </div>
      </div>
      {dial || directions ? (
        <div className="flex shrink-0 gap-2">
          {dial ? (
            <LinkButton
              href={dial}
              variant="outline"
              className="min-h-11 flex-1 gap-1.5 rounded-lg text-primary"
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
              className="min-h-11 flex-1 gap-1.5 rounded-lg"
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
