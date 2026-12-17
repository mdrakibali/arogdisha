/**
 * Converts a Google Maps search/place URL into a Google Maps Directions URL
 * starting from the user's current location (when `origin` is omitted).
 * Returns `undefined` when no valid HTTP(S) map link is provided.
 */
export function buildGoogleMapsDirectionsUrl(
  mapsUrl?: string | null,
): string | undefined {
  const trimmed = mapsUrl?.trim()
  if (!trimmed) return undefined

  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return undefined
    }
    const query = parsed.searchParams.get("query")
    if (query) {
      return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`
    }
    return parsed.toString()
  } catch {
    return undefined
  }
}
