import type { PublicFacilityListItem } from "@arogdisha/contracts"
import { straightLineKm, type GeoPoint } from "@arogdisha/utils"

import { FacilityIcon } from "@/components/map/facility-icon"
import { distanceLabel } from "@/lib/nearby"

export type MapPlace = {
  readonly facility: PublicFacilityListItem
  readonly point: GeoPoint
}

/** The same places as the pins, nearest first once the position is known. */
export function PlaceList({
  places,
  from,
  onChoose,
}: {
  readonly places: readonly MapPlace[]
  readonly from: GeoPoint | null
  readonly onChoose: (slug: string) => void
}) {
  const rows = places
    .map((place) => ({
      ...place,
      km: from ? straightLineKm(from, place.point) : null,
    }))
    .sort((a, b) => (a.km ?? 0) - (b.km ?? 0))
  return (
    <ul className="divide-y divide-border">
      {rows.map(({ facility, km }) => (
        <li key={facility.id}>
          <button
            type="button"
            onClick={() => onChoose(facility.slug)}
            className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-action">
              <FacilityIcon type={facility.facilityType} className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-base leading-snug font-semibold text-primary">
                {facility.name}
              </span>
              <span className="block text-sm text-muted-foreground">
                {km === null
                  ? facility.upazilaName
                  : `সোজা দূরত্ব ${distanceLabel(km)}`}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
