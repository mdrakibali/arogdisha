import { describe, expect, it } from "vitest"
import type { PublicFacilityListItem } from "@arogdisha/contracts"

import { distanceLabel, placesByDistance } from "@/lib/nearby"
import { parseSavedPlaces } from "@/lib/saved-places"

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

describe("parseSavedPlaces", () => {
  const saved = {
    href: "/doctors/abc",
    title: "ডাক্তার",
    detail: "মেডিসিন",
    phone: null,
  }

  it("reads a valid list", () => {
    expect(parseSavedPlaces(JSON.stringify([saved]))).toEqual([saved])
  })

  it.each([
    null,
    "not json",
    JSON.stringify([{ ...saved, href: "https://evil.example/doctors/a" }]),
  ])("treats unreadable or foreign content as empty: %s", (text) => {
    expect(parseSavedPlaces(text)).toEqual([])
  })
})
