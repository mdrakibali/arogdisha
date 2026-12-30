import { describe, expect, it } from "vitest"

import { isInDistrict, readPlaces } from "../src/lib/place-search"

const feature = (
  properties: object,
  coordinates: readonly number[] = [88.46, 26.03],
) => ({
  geometry: { coordinates },
  properties: { osm_type: "N", osm_id: 1, ...properties },
})

describe("place search", () => {
  it("turns an answer into rows with latitude and longitude the right way round", () => {
    const features = [
      feature({
        name: "পপুলার হাসপাতাল",
        street: "হাসপাতাল রোড",
        city: "ঠাকুরগাঁও",
        county: "ঠাকুরগাঁও",
      }),
    ]
    expect(readPlaces({ features })).toEqual([
      {
        id: "N1",
        name: "পপুলার হাসপাতাল",
        detail: "হাসপাতাল রোড, ঠাকুরগাঁও",
        point: { latitude: 26.03, longitude: 88.46 },
      },
    ])
  })

  it("leaves out rows without a name or a point, and survives a broken answer", () => {
    const features = [feature({}), feature({ name: "ক্লিনিক" }, [])]
    expect(readPlaces({ features })).toEqual([])
    expect(readPlaces(null)).toEqual([])
    expect(readPlaces({ features: "no" })).toEqual([])
  })

  it("knows which points are in Thakurgaon", () => {
    expect(isInDistrict({ latitude: 26.03, longitude: 88.46 })).toBe(true)
    expect(isInDistrict({ latitude: 23.81, longitude: 90.41 })).toBe(false)
  })
})
