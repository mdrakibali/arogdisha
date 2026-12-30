import { describe, expect, it } from "vitest"

import {
  buildGoogleMapsDirectionsUrl,
  generateSlug,
  geoPointFromMapsUrl,
  geoPointOf,
  mapsUrlOfPoint,
  storedMapsUrl,
  straightLineKm,
  toBengaliNumber,
  toLatinDigits,
} from "../src/index"

describe("@arogdisha/utils", () => {
  it("converts ASCII digits to Bengali numerals", () => {
    expect(toBengaliNumber("4.7")).toBe("৪.৭")
    expect(toBengaliNumber(2026)).toBe("২০২৬")
  })

  it("reads Bengali numerals typed into a form", () => {
    expect(toLatinDigits("০১৭১২-৩৪৫৬৭৮")).toBe("01712-345678")
    expect(toLatinDigits("৮00.৫০")).toBe("800.50")
  })

  it("measures a straight line between two stored points", () => {
    const hospital = geoPointOf({
      latitude: "26.030593",
      longitude: "88.475842",
    })!
    const baliadangi = geoPointOf({
      latitude: "26.096495",
      longitude: "88.276745",
    })!
    expect(straightLineKm(hospital, hospital)).toBe(0)
    expect(straightLineKm(hospital, baliadangi)).toBeCloseTo(21.2, 1)
    expect(geoPointOf({ latitude: "26.03", longitude: null })).toBeNull()
    expect(geoPointOf({ latitude: "126", longitude: "88" })).toBeNull()
  })

  it("reads the place, not the view centre, from a Google Maps link", () => {
    expect(
      geoPointFromMapsUrl(
        "https://www.google.com/maps/place/X/@26.01,88.40,15z/data=!3d26.0305!4d88.4758",
      ),
    ).toEqual({ latitude: 26.0305, longitude: 88.4758 })
    expect(
      geoPointFromMapsUrl("https://www.google.com/maps/@26.01,88.40,15z"),
    ).toEqual({ latitude: 26.01, longitude: 88.4 })
    expect(
      geoPointFromMapsUrl(
        "https://www.google.com/maps/search/?api=1&query=26.0305%2C88.4758",
      ),
    ).toEqual({ latitude: 26.0305, longitude: 88.4758 })
    expect(geoPointFromMapsUrl("https://maps.app.goo.gl/abc")).toBeNull()
    expect(geoPointFromMapsUrl("https://google.com/%")).toBeNull()
  })

  it("stores a chosen map point as a link that reads back the same", () => {
    const point = { latitude: 26.030112, longitude: 88.463245 }
    expect(geoPointFromMapsUrl(mapsUrlOfPoint(point))).toEqual(point)
  })

  it("prefers stored coordinates over an older link", () => {
    const googleMapsUrl = "https://www.google.com/maps/search/?query=clinic"
    const latitude = "26.0301120"
    const longitude = "88.4632450"
    expect(storedMapsUrl({ latitude, longitude, googleMapsUrl })).toBe(
      "https://www.google.com/maps?q=26.030112,88.463245",
    )
    expect(
      storedMapsUrl({ latitude: null, longitude: null, googleMapsUrl }),
    ).toBe(googleMapsUrl)
  })

  it("rejects unsafe or invalid map URLs and builds directions URLs", () => {
    expect(buildGoogleMapsDirectionsUrl("javascript:alert(1)")).toBeUndefined()
    expect(buildGoogleMapsDirectionsUrl("not-a-url")).toBeUndefined()
    expect(
      buildGoogleMapsDirectionsUrl(
        "https://www.google.com/maps/search/?api=1&query=Thakurgaon",
      ),
    ).toBe("https://www.google.com/maps/dir/?api=1&destination=Thakurgaon")
  })

  it("generates unique URL-safe slugs automatically for ASCII and Bengali names", () => {
    expect(generateSlug("Complete Blood Count (CBC)", "test")).toMatch(
      /^complete-blood-count-cbc-[0-9a-f]{6}$/,
    )
    expect(generateSlug("মেডিসিন", "specialty")).toMatch(
      /^specialty-[0-9a-f]{6}$/,
    )
  })
})
