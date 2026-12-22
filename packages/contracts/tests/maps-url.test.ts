import { describe, expect, it } from "vitest"

import { AdminFacilityInputSchema, isGoogleMapsUrl } from "../src/index"

describe("external Google Maps link policy", () => {
  it("accepts https Google Maps links only", () => {
    for (const url of [
      "https://www.google.com/maps/search/?api=1&query=Thakurgaon",
      "https://maps.google.com/?q=Thakurgaon",
      "https://maps.app.goo.gl/abc123",
      "https://goo.gl/maps/abc123",
    ]) {
      expect(isGoogleMapsUrl(url), url).toBe(true)
    }
  })

  it("rejects plain http, foreign hosts, lookalikes and embedded credentials", () => {
    for (const url of [
      "http://www.google.com/maps",
      "https://evil.example/maps",
      "https://www.google.com.evil.example/maps",
      "https://user:pass@www.google.com/maps",
      "https://www.google.com/search?q=maps",
      "javascript:alert(1)",
    ]) {
      expect(isGoogleMapsUrl(url), url).toBe(false)
    }
  })

  it("is enforced on admin facility input but stays optional", () => {
    const base = {
      facilityType: "clinic_diagnostic",
      name: "ডেমো ক্লিনিক",
      upazilaSlug: "sadar",
    }
    expect(AdminFacilityInputSchema.safeParse(base).success).toBe(true)
    expect(
      AdminFacilityInputSchema.safeParse({
        ...base,
        googleMapsUrl: "https://evil.example/maps",
      }).success,
    ).toBe(false)
  })
})
