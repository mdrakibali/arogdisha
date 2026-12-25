"use client"

import { useSyncExternalStore } from "react"

import {
  readLocation,
  readServerLocation,
  subscribeToLocation,
} from "@/lib/user-location"

export function useUserLocation() {
  return useSyncExternalStore(
    subscribeToLocation,
    readLocation,
    readServerLocation,
  )
}
