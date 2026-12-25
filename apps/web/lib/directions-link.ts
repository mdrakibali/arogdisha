import { buildGoogleMapsDirectionsUrl, geoPointOf } from "@arogdisha/utils"

/**
 * Opens the way inside Arogdisha when the place has a map point. Without one,
 * Google Maps can still search for the name.
 */
export function directionsLink(place: {
  readonly slug: string
  readonly latitude?: string | null
  readonly longitude?: string | null
  readonly googleMapsUrl?: string | null
}) {
  const { latitude = null, longitude = null } = place
  if (geoPointOf({ latitude, longitude }))
    return { href: `/map?to=${encodeURIComponent(place.slug)}` }
  const href = buildGoogleMapsDirectionsUrl(place.googleMapsUrl)
  return href ? { href, target: "_blank", rel: "noopener noreferrer" } : null
}
