import type { GeoPoint } from "@arogdisha/utils"

import type { RouteStep, TravelRoute } from "@/lib/route-directions"

export type RouteProgress = {
  /** How far the traveller is from the drawn line. */
  readonly offMeters: number
  /** Far enough from the line to need a new route. */
  readonly lost: boolean
  readonly remainingMeters: number
  readonly remainingSeconds: number
  readonly nextStep: RouteStep
  readonly metersToNext: number
  /** Compass direction of the road here, for turning the map. */
  readonly bearing: number
}

const OFF_ROUTE_METERS = 70
/** People often start in a yard or a field, some way from the first road. */
const OFF_START_METERS = 250

const METERS_PER_DEGREE = 111_195

/** Finds the traveller on the line. Flat geometry is exact enough in a town. */
export function progressOnRoute(
  route: TravelRoute,
  point: GeoPoint,
): RouteProgress {
  const east = METERS_PER_DEGREE * Math.cos((point.latitude * Math.PI) / 180)
  const local = route.line.map(([longitude, latitude]) => ({
    x: (longitude - point.longitude) * east,
    y: (latitude - point.latitude) * METERS_PER_DEGREE,
  }))
  let walked = 0
  let best = { off: Number.POSITIVE_INFINITY, along: 0, bearing: 0 }
  for (let index = 1; index < local.length; index += 1) {
    const start = local[index - 1]!
    const end = local[index]!
    const dx = end.x - start.x
    const dy = end.y - start.y
    const length = Math.hypot(dx, dy)
    if (length === 0) continue
    const share = Math.min(
      1,
      Math.max(0, -(start.x * dx + start.y * dy) / length ** 2),
    )
    const off = Math.hypot(start.x + dx * share, start.y + dy * share)
    if (off < best.off) {
      best = {
        off,
        along: walked + length * share,
        bearing: ((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360,
      }
    }
    walked += length
  }
  // The service measures along the globe, so put our own sum on its scale.
  const done = walked ? (best.along / walked) * route.meters : 0
  const remainingMeters = Math.max(0, route.meters - done)

  let turnAt = 0
  let nextStep = route.steps.at(-1)!
  let metersToNext = remainingMeters
  for (const [index, step] of route.steps.entries()) {
    if (index > 0 && turnAt > done + 8) {
      nextStep = step
      metersToNext = turnAt - done
      break
    }
    turnAt += step.meters
  }
  return {
    offMeters: best.off,
    lost: best.off > (done < 30 ? OFF_START_METERS : OFF_ROUTE_METERS),
    remainingMeters,
    remainingSeconds: route.meters
      ? (remainingMeters / route.meters) * route.seconds
      : 0,
    nextStep,
    metersToNext,
    bearing: best.bearing,
  }
}
