"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import {
  AttributionControl,
  type GeoJSONSource,
  LngLatBounds,
  type Map as MapLibreMap,
  Marker,
  NavigationControl,
} from "maplibre-gl"
import type { GeoPoint } from "@arogdisha/utils"

import type { TravelRoute } from "@/lib/route-directions"
import { createTownMap, showBengaliNames } from "@arogdisha/ui/lib/map-library"

const ROUTE_SOURCE = "route"
/** Room between the route and the edge of the map. */
const ROUTE_MARGIN = 56

export type MapPin = {
  readonly id: string
  readonly point: GeoPoint
  readonly anchor?: "center" | "bottom"
  readonly content: ReactNode
  /** Drawn above the other pins. */
  readonly front?: boolean
}

type MapCanvasProps = {
  readonly pins: readonly MapPin[]
  readonly route: TravelRoute | null
  /** Set during a trip: the camera stays here and turns with the road. */
  readonly follow: { point: GeoPoint; bearing: number } | null
  /** The place to bring into view when no route is drawn. */
  readonly focus: GeoPoint | null
  readonly onFailed: () => void
}

export default function MapCanvas({
  pins,
  route,
  follow,
  focus,
  onFailed,
}: MapCanvasProps) {
  const holder = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<MapLibreMap | null>(null)
  const [styled, setStyled] = useState(false)
  const failed = useRef(onFailed)

  useEffect(() => {
    failed.current = onFailed
  }, [onFailed])

  useEffect(() => {
    if (!holder.current) return
    let instance: MapLibreMap
    try {
      instance = createTownMap(holder.current)
    } catch {
      failed.current()
      return
    }
    instance.addControl(new AttributionControl({ compact: true }))
    instance.addControl(
      new NavigationControl({ showCompass: false }),
      "bottom-right",
    )
    let loaded = false
    // The pins need no tiles, so they show at once on a slow connection.
    setMap(instance)
    instance.once("style.load", () => {
      loaded = true
      prepareStyle(instance)
      setStyled(true)
    })
    // One missing tile is harmless. A map that never loads is not.
    const timer = setTimeout(() => {
      if (!loaded) failed.current()
    }, 25_000)
    return () => {
      clearTimeout(timer)
      setMap(null)
      setStyled(false)
      instance.remove()
    }
  }, [])

  useEffect(() => {
    if (!map || !styled) return
    map.getSource<GeoJSONSource>(ROUTE_SOURCE)?.setData({
      type: "FeatureCollection",
      features: route
        ? [
            {
              type: "Feature",
              properties: {},
              geometry: {
                type: "LineString",
                coordinates: route.line.map(([lng, lat]) => [lng, lat]),
              },
            },
          ]
        : [],
    })
  }, [map, styled, route])

  const travelling = follow !== null
  useEffect(() => {
    if (!map || travelling) return
    if (route) {
      const bounds = new LngLatBounds()
      for (const [lng, lat] of route.line) bounds.extend([lng, lat])
      map.fitBounds(bounds, {
        padding: ROUTE_MARGIN,
        bearing: 0,
        pitch: 0,
        maxZoom: 16,
      })
    } else if (focus) {
      map.easeTo({
        center: [focus.longitude, focus.latitude],
        zoom: Math.max(map.getZoom(), 15),
      })
    }
  }, [map, route, focus, travelling])

  useEffect(() => {
    if (!map || !follow) return
    map.easeTo({
      center: [follow.point.longitude, follow.point.latitude],
      bearing: follow.bearing,
      pitch: 45,
      zoom: 17,
      duration: 900,
      // More of the road ahead than of the road behind.
      offset: [0, map.getContainer().clientHeight / 6],
    })
  }, [map, follow])

  return (
    <div
      ref={holder}
      role="region"
      aria-label="ঠাকুরগাঁওয়ের ম্যাপ"
      // The library sets its own `position`, so the size must not depend on it.
      className="size-full [&_.maplibregl-ctrl-attrib]:text-[10px]!"
    >
      {map
        ? pins.map((pin) => <PinMarker key={pin.id} map={map} pin={pin} />)
        : null}
    </div>
  )
}

function PinMarker({ map, pin }: { map: MapLibreMap; pin: MapPin }) {
  const [element] = useState(() => document.createElement("div"))
  const { latitude, longitude } = pin.point
  const anchor = pin.anchor ?? "bottom"
  const front = pin.front ?? false
  useEffect(() => {
    const marker = new Marker({ element, anchor })
      .setLngLat([longitude, latitude])
      .addTo(map)
    marker.getElement().style.zIndex = front ? "1" : ""
    return () => {
      marker.remove()
    }
  }, [map, element, anchor, front, latitude, longitude])
  return createPortal(pin.content, element)
}

/** Bengali names first, and an empty line layer that the route fills later. */
function prepareStyle(map: MapLibreMap) {
  const token = (name: string) =>
    getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  const firstLabel = showBengaliNames(map)
  map.addSource(ROUTE_SOURCE, {
    type: "geojson",
    data: { type: "FeatureCollection", features: [] },
  })
  for (const [id, width, color] of [
    ["route-edge", 11, token("--background")],
    ["route-line", 7, token("--action")],
  ] as const)
    map.addLayer(
      {
        id,
        type: "line",
        source: ROUTE_SOURCE,
        layout: { "line-cap": "round", "line-join": "round" },
        paint: { "line-color": color || "white", "line-width": width },
      },
      firstLabel,
    )
}
