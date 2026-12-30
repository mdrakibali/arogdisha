export interface GeoPoint {
  readonly latitude: number
  readonly longitude: number
}

const EARTH_RADIUS_KM = 6371

function toPoint(
  latitude: string | number,
  longitude: string | number,
): GeoPoint | null {
  const point = { latitude: Number(latitude), longitude: Number(longitude) }
  const valid =
    Number.isFinite(point.latitude) &&
    Number.isFinite(point.longitude) &&
    Math.abs(point.latitude) <= 90 &&
    Math.abs(point.longitude) <= 180
  return valid ? point : null
}

/** Reads the two stored coordinate columns. Returns `null` when either is missing. */
export function geoPointOf(record: {
  readonly latitude: string | null
  readonly longitude: string | null
}): GeoPoint | null {
  if (!record.latitude || !record.longitude) return null
  return toPoint(record.latitude, record.longitude)
}

/** Straight-line distance. A road is always at least this long. */
export function straightLineKm(from: GeoPoint, to: GeoPoint): number {
  const radians = (degrees: number) => (degrees * Math.PI) / 180
  const halfLat = radians(to.latitude - from.latitude) / 2
  const halfLng = radians(to.longitude - from.longitude) / 2
  const a =
    Math.sin(halfLat) ** 2 +
    Math.cos(radians(from.latitude)) *
      Math.cos(radians(to.latitude)) *
      Math.sin(halfLng) ** 2
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)))
}

const PAIR = String.raw`(-?\d{1,2}\.\d+),\+?(-?\d{1,3}\.\d+)`

/**
 * Finds the place's coordinates in a full Google Maps link. The `!3d…!4d…`
 * pair marks the place itself, so it wins over `@…`, the centre of the view.
 * Short links carry no coordinates and give `null`.
 */
export function geoPointFromMapsUrl(url: string): GeoPoint | null {
  let text: string
  try {
    text = decodeURIComponent(url)
  } catch {
    return null
  }
  const match =
    /!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/.exec(text) ??
    new RegExp(`[?&](?:q|query|ll|destination)=${PAIR}`).exec(text) ??
    new RegExp(`@${PAIR}`).exec(text)
  return match ? toPoint(match[1]!, match[2]!) : null
}

/** The stored form of a chosen map point. `geoPointFromMapsUrl` reads it back. */
export const mapsUrlOfPoint = ({ latitude, longitude }: GeoPoint) =>
  `https://www.google.com/maps?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`

/**
 * What a form shows as the present map point. The two coordinate columns win,
 * because an older link may only hold a name to search for.
 */
export function storedMapsUrl(place: {
  readonly latitude: string | null
  readonly longitude: string | null
  readonly googleMapsUrl: string | null
}) {
  const point = geoPointOf(place)
  return point ? mapsUrlOfPoint(point) : place.googleMapsUrl
}
