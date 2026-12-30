import { describe, expect, it } from "vitest"
import type { PublicFacilityListItem } from "@arogdisha/contracts"

import { distanceLabel, placesByDistance, savedItemPath } from "@/lib/nearby"

const place = (slug: string, latitude: string | null) =>
  ({
    slug,
    latitude,
    longitude: latitude && "88.46",
  }) as PublicFacilityListItem

describe("placesByDistance", () => {
  const places = [
    place("far", "26.20"),
    place("none", null),
    place("near", "26.03"),
  ]

  it("puts the nearest first and unmeasured places last", () => {
    const sorted = placesByDistance(places, {
      latitude: 26.02,
      longitude: 88.46,
    })
    expect(sorted.map((item) => item.facility.slug)).toEqual([
      "near",
      "far",
      "none",
    ])
    expect(sorted[2]?.km).toBeNull()
  })

  it("keeps the given order when no position is known", () => {
    expect(
      placesByDistance(places, null).map((item) => item.facility.slug),
    ).toEqual(["far", "none", "near"])
  })
})

describe("distanceLabel", () => {
  it.each([
    [0.01, "৫০ মিটার"],
    [0.64, "৬৫০ মিটার"],
    [0.98, "১.০ কিমি"],
    [2.34, "২.৩ কিমি"],
    [14.6, "১৫ কিমি"],
  ])("writes %s km as %s", (km, label) => {
    expect(distanceLabel(km)).toBe(label)
  })
})

describe("savedItemPath", () => {
  it("opens the page of the saved record", () => {
    expect(savedItemPath({ entityType: "doctor", slug: "abc" })).toBe(
      "/doctors/abc",
    )
    expect(savedItemPath({ entityType: "blood_bank", slug: "a b" })).toBe(
      "/blood-banks/a%20b",
    )
  })
})
