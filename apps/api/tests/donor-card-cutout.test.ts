import { describe, expect, it, vi } from "vitest"

import { app } from "../src/app"

const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3])
const sendPhoto = (env: object, body: BodyInit = jpeg, type = "image/jpeg") =>
  app.request(
    "/api/v1/donor-card/cutout",
    { method: "POST", headers: { "Content-Type": type }, body },
    env,
  )

function images(output: () => Promise<unknown>) {
  const transform = vi.fn(() => ({ output }))
  return { transform, IMAGES: { input: () => ({ transform }) } }
}

describe("photo cut-out", () => {
  it("returns the person as WebP and leaves nothing in a cache", async () => {
    const { transform, IMAGES } = images(async () => ({
      response: () => new Response(new Uint8Array([9, 9])),
    }))
    const response = await sendPhoto({ IMAGES })
    expect(response.status).toBe(200)
    expect(response.headers.get("Content-Type")).toBe("image/webp")
    expect(response.headers.get("Cache-Control")).toBe("no-store")
    expect(transform).toHaveBeenCalledWith(
      expect.objectContaining({ segment: "foreground" }),
    )
  })

  it("answers 503 without the service, or when its allowance is used up", async () => {
    expect((await sendPhoto({})).status).toBe(503)
    const { IMAGES } = images(() => Promise.reject(new Error("9422")))
    expect((await sendPhoto({ IMAGES })).status).toBe(503)
  })

  it("refuses other files, large photos and too many requests", async () => {
    const { transform, IMAGES } = images(async () => new Response())
    expect((await sendPhoto({ IMAGES }, "hello")).status).toBe(400)
    expect((await sendPhoto({ IMAGES }, jpeg, "image/png")).status).toBe(415)
    expect(
      (await sendPhoto({ IMAGES }, new Uint8Array(1024 * 1024 + 1))).status,
    ).toBe(413)
    const LIMIT_CUTOUT = { limit: async () => ({ success: false }) }
    expect((await sendPhoto({ IMAGES, LIMIT_CUTOUT })).status).toBe(429)
    expect(transform).not.toHaveBeenCalled()
  })
})
