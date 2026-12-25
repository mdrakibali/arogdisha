"use client"

import { useSyncExternalStore } from "react"

import {
  readSavedPlaces,
  readServerSavedPlaces,
  subscribeToSavedPlaces,
} from "@/lib/saved-places"

export function useSavedPlaces() {
  return useSyncExternalStore(
    subscribeToSavedPlaces,
    readSavedPlaces,
    readServerSavedPlaces,
  )
}
