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
/** On a weak line it is better to say so than to keep someone waiting. */
const LONGEST_WAIT_MS = 7_000

/** How people type a word, and the spelling the map has. */
const SPELLINGS: readonly [RegExp, string][] = [
  [/^h[ao]s?h?p[aei]t[aeo]l$/, "hospital"],
  [/^(k|c)lini(k|c|ck)$/, "clinic"],
  [/^d(i|ay|y)a(g|gn|gon)os(ti|te)(c|k|cs)$/, "diagnostic"],
  [/^(bajar|bazaar)$/, "bazar"],
  [/^th?akurg(a|ao|aw|on|oan)$/, "thakurgaon"],
  [/^p(i|ee)rg[ao]nj$/, "pirganj"],
  [/^ran[ie]e?sh?[ao]nk[ao](i|oi)l$/, "ranisankail"],
]
/** Words that many places share, so the rest of the name can find one. */
const KIND_OF_PLACE =
  /^(hospital|clinic|diagnostic|cent(er|re)|pharmacy|হাসপাতাল|ক্লিনিক|ডায়াগনস্টিক|সেন্টার|ফার্মেসি)$/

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

/**
 * What to ask for, best first: the name as the map spells it, then the name
 * without words like "clinic", which the map often leaves out.
 */
export function placeQueries(text: string): string[] {
  const words = text
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map(
      (word) => SPELLINGS.find(([pattern]) => pattern.test(word))?.[1] ?? word,
    )
  const own = words.filter((word) => !KIND_OF_PLACE.test(word))
  const queries = [words.join(" "), own.join(" ")]
  return [...new Set(queries)].filter(Boolean)
}

async function askPhoton(text: string, signal: AbortSignal) {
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

/** Places of the district on OpenStreetMap, by a name in Bangla or English. */
export async function searchPlaces(text: string, stop: AbortSignal) {
  const tooLong = new AbortController()
  const giveUp = () => tooLong.abort()
  const timer = setTimeout(giveUp, LONGEST_WAIT_MS)
  stop.addEventListener("abort", giveUp)
  try {
    for (const query of placeQueries(text)) {
      const places = await askPhoton(query, tooLong.signal)
      if (places.length) return places
    }
    return []
  } finally {
    clearTimeout(timer)
    stop.removeEventListener("abort", giveUp)
  }
}
