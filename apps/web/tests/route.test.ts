import { describe, expect, it } from "vitest"

import { directionsLink } from "@/lib/directions-link"
import { parseRoute, turnInstruction } from "@/lib/route-directions"
import { progressOnRoute } from "@/lib/route-progress"

/** One kilometre north, then one kilometre east. */
const north = 1000 / 111_195
const east = north / Math.cos((26 * Math.PI) / 180)
const route = parseRoute({
  code: "Ok",
  routes: [
    {
      distance: 2000,
      duration: 600,
      geometry: {
        coordinates: [
          [88, 26],
          [88, 26 + north],
          [88 + east, 26 + north],
        ],
      },
      legs: [
        {
          steps: [
            { distance: 1000, name: "", maneuver: { type: "depart" } },
            {
              distance: 1000,
              name: "Bangabandhu Road",
              maneuver: { type: "turn", modifier: "right" },
            },
            { distance: 0, name: "", maneuver: { type: "arrive" } },
          ],
        },
      ],
    },
  ],
})

describe("the way to a place", () => {
  it("counts down to the next turn", () => {
    const progress = progressOnRoute(route, {
      latitude: 26 + north / 2,
      longitude: 88,
    })
    expect(progress.nextStep).toMatchObject({ turn: "right" })
    expect(progress.metersToNext).toBeCloseTo(500, -1)
    expect(progress.remainingMeters).toBeCloseTo(1500, -1)
    expect(progress.remainingSeconds).toBeCloseTo(450, -1)
    expect(progress.bearing).toBeCloseTo(0, 0)
    expect(progress.offMeters).toBeLessThan(1)
  })

  it("points to the end after the last turn", () => {
    const progress = progressOnRoute(route, {
      latitude: 26 + north,
      longitude: 88 + east / 2,
    })
    expect(progress.nextStep.turn).toBe("arrive")
    expect(progress.bearing).toBeCloseTo(90, 0)
  })

  it("notices when the traveller has left the road", () => {
    const progress = progressOnRoute(route, {
      latitude: 26 + north / 2,
      longitude: 88 - east / 5,
    })
    expect(progress.offMeters).toBeCloseTo(200, -1)
    expect(progress.lost).toBe(true)
  })

  it("lets someone walk to the first road without a new route", () => {
    const yard = (meters: number) =>
      progressOnRoute(route, {
        latitude: 26 - (meters / 1000) * north,
        longitude: 88,
      })
    expect(yard(150).lost).toBe(false)
    expect(yard(400).lost).toBe(true)
  })

  it("names the turns in Bengali", () => {
    expect(turnInstruction("turn", "left").text).toBe("বামে ঘুরুন")
    expect(turnInstruction("end of road", "sharp right").turn).toBe("right")
    expect(turnInstruction("roundabout", "left").text).toBe("গোলচত্বর পার হন")
    expect(turnInstruction("something new", "odd").text).toBe("সোজা যান")
  })

  it("rejects an answer without a route", () => {
    expect(() => parseRoute({ code: "NoRoute", routes: [] })).toThrow()
  })

  it("stays in the app only when the place has a map point", () => {
    const googleMapsUrl = "https://maps.app.goo.gl/abc"
    expect(
      directionsLink({
        slug: "a b",
        latitude: "26.03",
        longitude: "88.4",
        googleMapsUrl,
      }),
    ).toEqual({ href: "/map?to=a%20b" })
    expect(directionsLink({ slug: "a", googleMapsUrl })).toMatchObject({
      target: "_blank",
    })
    expect(directionsLink({ slug: "a" })).toBeNull()
  })
})
