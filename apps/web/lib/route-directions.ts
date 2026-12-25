import type { GeoPoint } from "@arogdisha/utils"
import { z } from "zod"

/** Free routing on OpenStreetMap roads, run by FOSSGIS. No key is needed. */
const ROUTING_ORIGIN = "https://routing.openstreetmap.de"

export type TravelMode = "car" | "bike" | "foot"

export const TRAVEL_MODES: readonly { value: TravelMode; label: string }[] = [
  { value: "car", label: "গাড়ি / অটো" },
  { value: "bike", label: "সাইকেল / ভ্যান" },
  { value: "foot", label: "হেঁটে" },
]

const positionSchema = z.tuple([z.number(), z.number()])
const responseSchema = z.object({
  code: z.literal("Ok"),
  routes: z
    .array(
      z.object({
        distance: z.number(),
        duration: z.number(),
        geometry: z.object({ coordinates: z.array(positionSchema).min(2) }),
        legs: z.array(
          z.object({
            steps: z.array(
              z.object({
                distance: z.number(),
                name: z.string(),
                maneuver: z.object({
                  type: z.string(),
                  modifier: z.string().optional(),
                }),
              }),
            ),
          }),
        ),
      }),
    )
    .min(1),
})

export type RouteStep = {
  readonly text: string
  readonly road: string
  readonly turn: "left" | "right" | "straight" | "back" | "arrive"
  /** Metres from this turn to the next one. */
  readonly meters: number
}

export type TravelRoute = {
  readonly meters: number
  readonly seconds: number
  /** Longitude first, as the map library wants it. */
  readonly line: readonly (readonly [number, number])[]
  readonly steps: readonly RouteStep[]
}

const TURNS: Record<string, Pick<RouteStep, "text" | "turn">> = {
  left: { text: "বামে ঘুরুন", turn: "left" },
  "slight left": { text: "একটু বামে চাপুন", turn: "left" },
  "sharp left": { text: "পুরো বামে ঘুরুন", turn: "left" },
  right: { text: "ডানে ঘুরুন", turn: "right" },
  "slight right": { text: "একটু ডানে চাপুন", turn: "right" },
  "sharp right": { text: "পুরো ডানে ঘুরুন", turn: "right" },
  straight: { text: "সোজা যান", turn: "straight" },
  uturn: { text: "ঘুরে উল্টো দিকে যান", turn: "back" },
}

export function turnInstruction(
  type: string,
  modifier?: string,
): Pick<RouteStep, "text" | "turn"> {
  if (type === "arrive") return { text: "পৌঁছে গেছেন", turn: "arrive" }
  if (type === "depart") return { text: "রওনা দিন", turn: "straight" }
  if (type.includes("roundabout") || type === "rotary")
    return { text: "গোলচত্বর পার হন", turn: "straight" }
  return TURNS[modifier ?? "straight"] ?? TURNS.straight!
}

export function parseRoute(body: unknown): TravelRoute {
  const route = responseSchema.parse(body).routes[0]!
  return {
    meters: route.distance,
    seconds: route.duration,
    line: route.geometry.coordinates,
    steps: route.legs.flatMap((leg) =>
      leg.steps.map((step) => ({
        ...turnInstruction(step.maneuver.type, step.maneuver.modifier),
        road: step.name,
        meters: step.distance,
      })),
    ),
  }
}

/** The start and the end of the trip leave the phone here, and only here. */
export async function fetchRoute(
  from: GeoPoint,
  to: GeoPoint,
  mode: TravelMode,
  signal: AbortSignal,
) {
  const pair = (point: GeoPoint) =>
    `${point.longitude.toFixed(5)},${point.latitude.toFixed(5)}`
  const response = await fetch(
    `${ROUTING_ORIGIN}/routed-${mode}/route/v1/driving/${pair(from)};${pair(to)}?overview=full&geometries=geojson&steps=true`,
    { signal, credentials: "omit", referrerPolicy: "origin" },
  )
  if (!response.ok) throw new Error(`Routing answered ${response.status}`)
  return parseRoute(await response.json())
}
