import { describe, expect, it } from "vitest"

import {
  buildGoogleMapsDirectionsUrl,
  generateSlug,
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
