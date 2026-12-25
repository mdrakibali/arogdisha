import Link from "next/link"
import {
  Building2,
  Droplets,
  type LucideIcon,
  Microscope,
  Navigation,
  Phone,
  Pill,
} from "lucide-react"
import type { PublicFacilityListItem } from "@arogdisha/contracts"
import { buildGoogleMapsDirectionsUrl } from "@arogdisha/utils"

import { distanceLabel, FACILITY_PATHS, type NearbyPlace } from "@/lib/nearby"
import { phoneHref } from "@/lib/public-display"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

const ICONS: Record<PublicFacilityListItem["facilityType"], LucideIcon> = {
  hospital: Building2,
  clinic_diagnostic: Microscope,
  blood_bank: Droplets,
  pharmacy: Pill,
}

export function NearbyPlaceCard({ place }: { place: NearbyPlace }) {
  const { facility, km } = place
  const Icon = ICONS[facility.facilityType]
  const directions = buildGoogleMapsDirectionsUrl(facility.googleMapsUrl)
  const dial = phoneHref(facility.phonePrimary)
  return (
    <li className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:gap-5">
      <div className="flex min-w-0 flex-1 items-start gap-3.5">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent text-action">
          <Icon className="size-6" aria-hidden="true" />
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
              href={directions}
              variant="action"
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-11 flex-1 gap-1.5 rounded-lg"
              aria-label={`${facility.name}: Google Maps-এ পথ দেখুন`}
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
