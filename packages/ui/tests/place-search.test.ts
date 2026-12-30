import { afterEach, describe, expect, it, vi } from "vitest"

import {
  isInDistrict,
  placeQueries,
  readPlaces,
  searchPlaces,
} from "../src/lib/place-search"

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

  it.each([
    ["haspatal", ["hospital"]],
    ["Popular  Haspatal", ["popular hospital", "popular"]],
    ["modern klinik", ["modern clinic", "modern"]],
    ["Diagnostic", ["diagnostic"]],
    ["dayagnostik", ["diagnostic"]],
    ["pirgonj bajar", ["pirganj bazar"]],
    ["পপুলার হাসপাতাল", ["পপুলার হাসপাতাল", "পপুলার"]],
  ])("asks the map for %s in its own spelling", (typed, queries) => {
    expect(placeQueries(typed)).toEqual(queries)
  })

  describe("asking", () => {
    afterEach(() => {
      vi.useRealTimers()
      vi.unstubAllGlobals()
    })
    const hanging = (_: string, { signal }: RequestInit) =>
      new Promise((_resolve, reject) =>
        signal!.addEventListener("abort", () => reject(new Error("stopped"))),
      )

    it("tries the name alone when the whole text finds nothing", async () => {
      const found = [feature({ name: "Modern Plaza" })]
      const fetcher = vi
        .fn()
        .mockResolvedValueOnce(Response.json({ features: [] }))
        .mockResolvedValueOnce(Response.json({ features: found }))
      vi.stubGlobal("fetch", fetcher)
      const places = await searchPlaces(
        "modern clinic",
        new AbortController().signal,
      )
      expect(places.map(({ name }) => name)).toEqual(["Modern Plaza"])
      expect(fetcher).toHaveBeenCalledTimes(2)
    })

    it("gives up on an answer that does not come", async () => {
      vi.useFakeTimers()
      vi.stubGlobal("fetch", hanging)
      const asked = searchPlaces("popular", new AbortController().signal)
      const failed = expect(asked).rejects.toThrow("stopped")
      await vi.advanceTimersByTimeAsync(7_000)
      await failed
    })

    it("stops when the person types on", async () => {
      vi.stubGlobal("fetch", hanging)
      const typing = new AbortController()
      const asked = searchPlaces("popular", typing.signal)
      typing.abort()
      await expect(asked).rejects.toThrow("stopped")
    })
  })
})
