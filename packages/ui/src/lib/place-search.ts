import type { GeoPoint } from "@arogdisha/utils"

export type FoundPlace = {
  readonly id: string
  readonly name: string
  /** Road and town, to tell two places of one name apart. */
  readonly detail: string
  readonly point: GeoPoint
}

/** Thakurgaon district: west, south, east, north. */
const DISTRICT = [88.05, 25.65, 88.65, 26.22] as const
const SEARCH_URL = "https://photon.komoot.io/api/"
const MOST_RESULTS = 6

type PhotonFeature = {
  readonly geometry?: { readonly coordinates?: readonly number[] }
  readonly properties?: Readonly<Record<string, unknown>>
}

export function isInDistrict({ latitude, longitude }: GeoPoint) {
  const [west, south, east, north] = DISTRICT
  return (
    longitude >= west &&
    longitude <= east &&
    latitude >= south &&
    latitude <= north
  )
}

/** Turns an answer of the search service into rows. Unnamed ones are left out. */
export function readPlaces(answer: unknown): FoundPlace[] {
  const { features } = (answer ?? {}) as { features?: readonly PhotonFeature[] }
  if (!Array.isArray(features)) return []
  return features.flatMap(({ geometry, properties = {} }: PhotonFeature) => {
    const [longitude, latitude] = geometry?.coordinates ?? []
    const { name, street, city, county, osm_type, osm_id } = properties
    if (typeof name !== "string" || !name) return []
    if (typeof latitude !== "number" || typeof longitude !== "number") return []
    const parts = [street, city, county].filter(
      (part): part is string => typeof part === "string" && part !== name,
    )
    return [
      {
        id: `${String(osm_type)}${String(osm_id)}`,
        name,
        detail: [...new Set(parts)].join(", "),
        point: { latitude, longitude },
      },
    ]
  })
}

/** Places of the district on OpenStreetMap, by a name in Bangla or English. */
export async function searchPlaces(text: string, signal: AbortSignal) {
  const query = new URLSearchParams({
    q: text,
    limit: String(MOST_RESULTS),
    bbox: DISTRICT.join(","),
    lat: "26.033",
    lon: "88.474",
  })
  const response = await fetch(`${SEARCH_URL}?${query}`, { signal })
  if (!response.ok) throw new Error(`Place search ${response.status}`)
  return readPlaces(await response.json())
}
