import type { PublicFacilityListItem, SavedItem } from "@arogdisha/contracts"
import {
  geoPointOf,
  straightLineKm,
  toBengaliNumber,
  type GeoPoint,
} from "@arogdisha/utils"

export const FACILITY_PATHS = {
  hospital: "/hospitals",
  clinic_diagnostic: "/clinics",
  blood_bank: "/blood-banks",
  pharmacy: "/pharmacies",
} as const satisfies Record<PublicFacilityListItem["facilityType"], string>

/** A place that has a sourced point on the map. */
export interface MapPlace {
  readonly facility: PublicFacilityListItem
  readonly point: GeoPoint
}

export interface NearbyPlace {
  readonly facility: PublicFacilityListItem
  /** `null` when the place has no sourced coordinates or no position is known. */
  readonly km: number | null
}

/** "৬৫০ মিটার" below one kilometre, otherwise "২.৩ কিমি". */
export function distanceLabel(km: number) {
  if (km < 0.975) {
    return `${toBengaliNumber(Math.max(50, Math.round((km * 1000) / 50) * 50))} মিটার`
  }
  return `${toBengaliNumber(km < 10 ? km.toFixed(1) : Math.round(km))} কিমি`
}

/** Nearest first. Places without a distance keep their order at the end. */
export function placesByDistance(
  facilities: readonly PublicFacilityListItem[],
  from: GeoPoint | null,
): NearbyPlace[] {
  return facilities
    .map((facility) => {
      const point = geoPointOf(facility)
      return {
        facility,
        km: from && point ? straightLineKm(from, point) : null,
      }
    })
    .sort((a, b) => {
      if (a.km === null || b.km === null) {
        return Number(a.km === null) - Number(b.km === null)
      }
      return a.km - b.km
    })
}

export function savedItemPath({
  entityType,
  slug,
}: Pick<SavedItem, "entityType" | "slug">) {
  const base = entityType === "doctor" ? "/doctors" : FACILITY_PATHS[entityType]
  return `${base}/${encodeURIComponent(slug)}`
}
