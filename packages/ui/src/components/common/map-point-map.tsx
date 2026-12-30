"use client"

import { useEffect, useRef } from "react"
import {
  AttributionControl,
  Marker,
  NavigationControl,
  type Map as MapLibreMap,
} from "maplibre-gl"
import type { GeoPoint } from "@arogdisha/utils"

import { createTownMap, showBengaliNames } from "../../lib/map-library"

type MapPointMapProps = {
  readonly point: GeoPoint | null
  /** Left out when the pin is only shown. */
  readonly onChange?: (point: GeoPoint) => void
  readonly onFailed: () => void
}

/** Tap to put the pin, drag it to move it. */
export default function MapPointMap({
  point,
  onChange,
  onFailed,
}: MapPointMapProps) {
  const holder = useRef<HTMLDivElement>(null)
  const map = useRef<MapLibreMap | null>(null)
  const pin = useRef<Marker | null>(null)
  const handlers = useRef({ onChange, onFailed })
  const editable = onChange !== undefined

  useEffect(() => {
    handlers.current = { onChange, onFailed }
  }, [onChange, onFailed])

  useEffect(() => {
    if (!holder.current) return
    let instance: MapLibreMap
    try {
      instance = createTownMap(holder.current)
    } catch {
      handlers.current.onFailed()
      return
    }
    const color = getComputedStyle(document.documentElement)
      .getPropertyValue("--destructive")
      .trim()
    const marker = new Marker({ draggable: editable, color: color || "red" })
    const choose = ({ lat, lng }: { lat: number; lng: number }) =>
      handlers.current.onChange?.({ latitude: lat, longitude: lng })
    marker.on("dragend", () => choose(marker.getLngLat()))
    instance.on("click", ({ lngLat }) => choose(lngLat))
    instance.addControl(new NavigationControl({ showCompass: false }))
    instance.addControl(new AttributionControl({ compact: true }))
    instance.once("style.load", () => showBengaliNames(instance))
    map.current = instance
    pin.current = marker
    return () => {
      map.current = null
      pin.current = null
      instance.remove()
    }
  }, [editable])

  useEffect(() => {
    const [town, marker] = [map.current, pin.current]
    if (!town || !marker) return
    if (!point) {
      marker.remove()
      return
    }
    const place: [number, number] = [point.longitude, point.latitude]
    marker.setLngLat(place).addTo(town)
    // A pin that is already in view stays put, so a tap does not move the map.
    if (!town.getBounds().contains(place) || town.getZoom() < 15)
      town.easeTo({ center: place, zoom: Math.max(town.getZoom(), 16) })
  }, [point])

  return (
    <div
      ref={holder}
      role="region"
      aria-label={editable ? "ম্যাপ। জায়গায় চাপলে পিন বসবে।" : "ম্যাপে জায়গা"}
      className="h-72 w-full overflow-hidden rounded-xl border border-border bg-muted sm:h-80 [&_.maplibregl-canvas]:cursor-pointer [&_.maplibregl-ctrl-attrib]:text-[10px]!"
    />
  )
}
