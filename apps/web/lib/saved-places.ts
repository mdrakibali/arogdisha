import { z } from "zod"

const STORAGE_KEY = "arogdisha.saved"
const LIMIT = 60

const SavedPlaceSchema = z.object({
  href: z
    .string()
    .regex(/^\/(doctors|clinics|hospitals|blood-banks|pharmacies)\/[^/]+$/),
  title: z.string().min(1).max(200),
  detail: z.string().max(300),
  phone: z.string().max(40).nullable(),
})

export type SavedPlace = z.infer<typeof SavedPlaceSchema>

const EMPTY: readonly SavedPlace[] = []
let cachedText: string | null = null
let cachedPlaces: readonly SavedPlace[] = EMPTY
const listeners = new Set<() => void>()

/** Anything unreadable in storage counts as an empty list. */
export function parseSavedPlaces(text: string | null): readonly SavedPlace[] {
  if (!text) return EMPTY
  try {
    return z.array(SavedPlaceSchema).max(LIMIT).parse(JSON.parse(text))
  } catch {
    return EMPTY
  }
}

/** The list stays in this browser. Nothing about it reaches the server. */
export function readSavedPlaces() {
  let text: string | null
  try {
    text = window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return EMPTY
  }
  if (text !== cachedText) {
    cachedText = text
    cachedPlaces = parseSavedPlaces(text)
  }
  return cachedPlaces
}

export const readServerSavedPlaces = () => EMPTY

export function subscribeToSavedPlaces(listener: () => void) {
  listeners.add(listener)
  window.addEventListener("storage", listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", listener)
  }
}

export function toggleSavedPlace(place: SavedPlace) {
  const current = readSavedPlaces()
  const kept = current.filter((item) => item.href !== place.href)
  const next =
    kept.length === current.length ? [place, ...kept].slice(0, LIMIT) : kept
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    return
  }
  for (const listener of listeners) listener()
}
