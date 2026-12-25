import type { GeoPoint } from "@arogdisha/utils"

export type UserLocation =
  | { readonly status: "idle" | "asking" | "denied" | "failed" }
  | { readonly status: "ready"; readonly point: GeoPoint }

const IDLE: UserLocation = { status: "idle" }

/**
 * The visitor's position lives in this variable only. It is never sent to a
 * server or written to storage, and it is gone when the tab reloads.
 */
let current: UserLocation = IDLE
const listeners = new Set<() => void>()

function set(next: UserLocation) {
  current = next
  for (const listener of listeners) listener()
}

export function subscribeToLocation(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const readLocation = () => current
export const readServerLocation = () => IDLE

/** Opens the browser's permission question, so call it only from a tap. */
export function requestLocation() {
  if (!("geolocation" in navigator)) {
    set({ status: "failed" })
    return
  }
  set({ status: "asking" })
  navigator.geolocation.getCurrentPosition(
    ({ coords }) =>
      set({
        status: "ready",
        point: { latitude: coords.latitude, longitude: coords.longitude },
      }),
    (error) =>
      set({
        status: error.code === error.PERMISSION_DENIED ? "denied" : "failed",
      }),
    { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
  )
}

export function forgetLocation() {
  set(IDLE)
}
