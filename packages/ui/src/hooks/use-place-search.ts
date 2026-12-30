"use client"

import { useEffect, useState } from "react"

import { searchPlaces, type FoundPlace } from "../lib/place-search"

const TYPING_PAUSE_MS = 350
const FEWEST_LETTERS = 3

type Found = { key: string; places: readonly FoundPlace[] | "failed" }

/** Places for what was typed. Null while there is too little to search for. */
export function usePlaceSearch(text: string) {
  const [found, setFound] = useState<Found | null>(null)
  const [tries, setTries] = useState(0)
  const wanted = text.trim()
  const key = `${tries} ${wanted}`
  useEffect(() => {
    if (wanted.length < FEWEST_LETTERS) return
    const stop = new AbortController()
    const timer = setTimeout(() => {
      searchPlaces(wanted, stop.signal).then(
        (places) => setFound({ key, places }),
        () => {
          if (!stop.signal.aborted) setFound({ key, places: "failed" })
        },
      )
    }, TYPING_PAUSE_MS)
    return () => {
      clearTimeout(timer)
      stop.abort()
    }
  }, [wanted, key])
  const places =
    wanted.length < FEWEST_LETTERS
      ? null
      : found?.key === key
        ? found.places
        : ("searching" as const)
  return { places, retry: () => setTries((count) => count + 1) }
}
