import { describe, expect, it, vi } from "vitest"

import { createDirectoryClient } from "../src/index"

const emptyPage = {
  success: true,
  message: "ok",
  data: [],
  meta: { page: 1, limit: 20, total: 0, totalPages: 1, hasMore: false },
}

function clientWithCapture() {
  const fetcher = vi.fn<typeof fetch>(
    async () =>
      new Response(JSON.stringify(emptyPage), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
  )
  const client = createDirectoryClient({
    baseUrl: "http://127.0.0.1:8787",
    fetcher,
  })
  const lastUrl = () => new URL(String(fetcher.mock.calls.at(-1)?.[0]))
  return { client, lastUrl }
}

describe("directory client query parameter names", () => {
  it("sends the API parameter names q and day for doctor lists", async () => {
    const { client, lastUrl } = clientWithCapture()
    await client.getDoctors({ q: "হৃদরোগ", day: "SAT", upazila: "sadar" })
    const url = lastUrl()
    expect(url.pathname).toBe("/api/v1/doctors")
    expect(url.searchParams.get("q")).toBe("হৃদরোগ")
    expect(url.searchParams.get("day")).toBe("SAT")
    expect(url.searchParams.get("upazila")).toBe("sadar")
    expect(url.searchParams.has("search")).toBe(false)
    expect(url.searchParams.has("weekday")).toBe(false)
  })

  it("sends the facility filter and sort options on both diagnostic comparison endpoints", async () => {
    const { client, lastUrl } = clientWithCapture()
    const facilityId = "12345678-1234-4abc-abcd-123456789abc"
    const filters = { facilityId, sort: "facility", page: 2 } as const
    await client.getTestPrices("test-id", filters)
    expect(lastUrl().pathname).toBe("/api/v1/tests/test-id/prices")
    expect(Object.fromEntries(lastUrl().searchParams)).toEqual({
      facilityId,
      sort: "facility",
      page: "2",
    })
    await client.getTestFacilities("test-id", filters)
    expect(lastUrl().pathname).toBe("/api/v1/tests/test-id/facilities")
    expect(lastUrl().searchParams.get("facilityId")).toBe(facilityId)
  })

  it("omits empty and undefined parameters", async () => {
    const { client, lastUrl } = clientWithCapture()
    await client.getClinics({ q: "", page: 2 })
    const url = lastUrl()
    expect(url.searchParams.has("q")).toBe(false)
    expect(url.searchParams.get("page")).toBe("2")
  })

  it("exposes the hospital contacts read", async () => {
    const fetcher = vi.fn<typeof fetch>(
      async () =>
        new Response(
          JSON.stringify({
            success: true,
            message: "ok",
            data: {
              hospitalPhonePrimary: null,
              hospitalPhoneSecondary: null,
              hospitalEmail: null,
              helplines: [],
            },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
    )
    const client = createDirectoryClient({
      baseUrl: "http://127.0.0.1:8787",
      fetcher,
    })
    await expect(client.getHospitalContacts()).resolves.toMatchObject({
      data: { helplines: [] },
    })
    expect(String(fetcher.mock.calls[0]?.[0])).toBe(
      "http://127.0.0.1:8787/api/v1/hospital/contacts",
    )
  })
})
