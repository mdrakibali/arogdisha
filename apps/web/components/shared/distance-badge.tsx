"use client"

import { Navigation } from "lucide-react"
import { geoPointOf, straightLineKm } from "@arogdisha/utils"

import { useUserLocation } from "@/hooks/use-user-location"
import { distanceLabel } from "@/lib/nearby"

/** Shows nothing until the visitor has shared a position in this tab. */
export function DistanceBadge({
  latitude,
  longitude,
}: {
  readonly latitude: string | null
  readonly longitude: string | null
}) {
  const location = useUserLocation()
  const point = geoPointOf({ latitude, longitude })
  if (location.status !== "ready" || !point) return null
  return (
    <span className="inline-flex items-center gap-1 font-medium text-action">
      <Navigation className="size-3.5" aria-hidden="true" />
      সোজা দূরত্ব {distanceLabel(straightLineKm(location.point, point))}
    </span>
  )
}
