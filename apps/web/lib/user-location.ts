import type { GeoPoint } from "@arogdisha/utils"

export type UserLocation =
  | { readonly status: "idle" | "asking" | "denied" | "failed" }
  | { readonly status: "ready"; readonly point: GeoPoint }

const IDLE: UserLocation = { status: "idle" }

/**
 * The visitor's position lives in this variable only. It never reaches our
 * server or storage, and it is gone when the tab reloads. The map sends the start
 * of a trip to the routing service, and says so next to the button.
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

function accept({ coords }: GeolocationPosition) {
  const point = { latitude: coords.latitude, longitude: coords.longitude }
  set({ status: "ready", point })
  return point
}

/** Opens the browser's permission question, so call it only from a tap. */
export function requestLocation(): Promise<GeoPoint | null> {
  return new Promise((resolve) => {
    if (!("geolocation" in navigator)) {
      set({ status: "failed" })
      resolve(null)
      return
    }
    set({ status: "asking" })
    navigator.geolocation.getCurrentPosition(
      (position) => resolve(accept(position)),
      (error) => {
        set({
          status: error.code === error.PERMISSION_DENIED ? "denied" : "failed",
        })
        resolve(null)
      },
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
    )
  })
}

/** Keeps the position fresh during a trip. A weak signal keeps the last one. */
export function followLocation() {
  if (!("geolocation" in navigator)) return () => {}
  const id = navigator.geolocation.watchPosition(accept, undefined, {
    enableHighAccuracy: true,
    maximumAge: 2_000,
  })
  return () => navigator.geolocation.clearWatch(id)
}

export function forgetLocation() {
  set(IDLE)
}
