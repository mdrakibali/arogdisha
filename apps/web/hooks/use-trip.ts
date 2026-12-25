"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import type { GeoPoint } from "@arogdisha/utils"

import { useUserLocation } from "@/hooks/use-user-location"
import {
  fetchRoute,
  type TravelMode,
  type TravelRoute,
} from "@/lib/route-directions"
import { progressOnRoute } from "@/lib/route-progress"
import { speakBengali, stopSpeaking } from "@/lib/spoken-directions"
import { followLocation, requestLocation } from "@/lib/user-location"

const ARRIVED_METERS = 40
const ARRIVED_OFF_METERS = 70
/** The routing service is free and shared, so ask for a new way rarely. */
const REROUTE_PAUSE_MS = 15_000

export function useTrip(destination: GeoPoint | null) {
  const location = useUserLocation()
  const point = location.status === "ready" ? location.point : null
  const [mode, setMode] = useState<TravelMode>("car")
  const [route, setRoute] = useState<TravelRoute | null>(null)
  const [status, setStatus] = useState<"idle" | "loading" | "failed">("idle")
  const [travelling, setTravelling] = useState(false)
  const [spoken, setSpoken] = useState(true)
  const request = useRef<AbortController | null>(null)
  const lastRequest = useRef(0)

  async function load(from: GeoPoint, nextMode: TravelMode) {
    if (!destination) return
    request.current?.abort()
    const controller = new AbortController()
    request.current = controller
    lastRequest.current = Date.now()
    setStatus("loading")
    const timer = setTimeout(() => controller.abort("timeout"), 15_000)
    try {
      const next = await fetchRoute(
        from,
        destination,
        nextMode,
        controller.signal,
      )
      if (request.current !== controller) return
      setRoute(next)
      setStatus("idle")
    } catch {
      if (request.current === controller) setStatus("failed")
    } finally {
      clearTimeout(timer)
    }
  }

  async function show(nextMode = mode) {
    setMode(nextMode)
    const from = point ?? (await requestLocation())
    if (from) await load(from, nextMode)
  }

  const clear = useCallback(() => {
    request.current?.abort()
    request.current = null
    setRoute(null)
    setStatus("idle")
    setTravelling(false)
  }, [])

  const progress = useMemo(
    () => (travelling && route && point ? progressOnRoute(route, point) : null),
    [travelling, route, point],
  )
  const arrived =
    progress !== null &&
    progress.remainingMeters < ARRIVED_METERS &&
    progress.offMeters < ARRIVED_OFF_METERS

  useEffect(() => {
    if (!travelling) return
    const stop = followLocation()
    // Keeps the screen on. Older phones refuse, and the trip still works.
    let lock: WakeLockSentinel | undefined
    let done = false
    void navigator.wakeLock
      ?.request("screen")
      .then((value) => {
        if (done) void value.release()
        else lock = value
      })
      .catch(() => undefined)
    return () => {
      done = true
      stop()
      void lock?.release()
    }
  }, [travelling])

  const lost = progress?.lost ?? false
  useEffect(() => {
    if (!lost || !point || Date.now() - lastRequest.current < REROUTE_PAUSE_MS)
      return
    void load(point, mode)
    // `load` changes on every render; the position is what should trigger this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lost, point])

  useEffect(() => () => request.current?.abort(), [])

  // Said once when the turn is far enough to prepare, and once just before it.
  const next = progress?.nextStep
  const near = progress ? progress.metersToNext < 60 : false
  const announcement =
    !travelling || !next || lost
      ? null
      : arrived
        ? "আপনি পৌঁছে গেছেন"
        : near
          ? `এখন ${next.text}`
          : `সামনে ${next.text}`
  useEffect(() => {
    if (spoken && announcement) speakBengali(announcement)
  }, [spoken, announcement, next])
  useEffect(() => stopSpeaking, [])

  return {
    location,
    point,
    mode,
    route,
    status,
    travelling,
    progress,
    arrived,
    lost,
    spoken,
    toggleSpoken: () => {
      stopSpeaking()
      setSpoken((value) => !value)
    },
    show,
    clear,
    start: () => setTravelling(true),
    stop: () => setTravelling(false),
  }
}

export type Trip = ReturnType<typeof useTrip>
