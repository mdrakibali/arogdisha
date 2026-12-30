import { describe, expect, it, vi } from "vitest"

import { createMediaClient } from "../src/media"

describe("media client", () => {
  it("retrieves public media without wrapping binary responses", async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(new Uint8Array([1, 2, 3]), {
        headers: { "Content-Type": "image/png" },
      }),
    )
    const client = createMediaClient({
      baseUrl: "https://api.example.test",
      fetcher,
    })
    const response = await client.getPublicMedia(
      "00000000-0000-4000-8000-000000000001",
    )
    expect(response.headers.get("Content-Type")).toBe("image/png")
    expect(fetcher.mock.calls[0]?.[0]).toBe(
      "https://api.example.test/api/v1/media/00000000-0000-4000-8000-000000000001",
    )
  })

  it("tells why the API refused a photo", async () => {
    const message = "একটি সমর্থিত ও নিরাপদ ছবি আপলোড করুন।"
    const client = createMediaClient({
      baseUrl: "https://api.example.test",
      fetcher: vi
        .fn()
        .mockResolvedValue(
          Response.json(
            { error: { code: "BAD_REQUEST", message } },
            { status: 400 },
          ),
        ),
    })
    await expect(
      client.uploadAdminFile(new Blob(["x"]), "FACILITY_PHOTO"),
    ).rejects.toMatchObject({ statusCode: 400, message })
  })
})
