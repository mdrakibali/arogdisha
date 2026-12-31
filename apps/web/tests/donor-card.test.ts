import { describe, expect, it } from "vitest"

import { CARD_PALETTES, CARD_TEMPLATES } from "@/constants/donor-card.constant"
import { cleanAlpha, solidBox } from "@/lib/donor-card/person"

function luminance(hex: string) {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((at) => {
    const part = parseInt(hex.slice(at, at + 2), 16) / 255
    return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrast(one: string, other: string) {
  const [dark = 0, light = 0] = [luminance(one), luminance(other)].sort(
    (a, b) => a - b,
  )
  return (light + 0.05) / (dark + 0.05)
}

describe("donor card", () => {
  it.each(CARD_PALETTES)("keeps $id text readable", ({ base, soft, ink }) => {
    expect(contrast(base, "#ffffff")).toBeGreaterThan(4.5)
    expect(contrast(base, soft)).toBeGreaterThan(4.5)
    expect(contrast(ink, soft)).toBeGreaterThan(4.5)
  })

  it("names every design once", () => {
    const ids = CARD_TEMPLATES.map(({ id }) => id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it("finds the person in a cut photo, and refuses an empty one", () => {
    const [width, height] = [10, 10]
    const data = new Uint8ClampedArray(width * height * 4)
    expect(solidBox({ data, width, height })).toBeNull()
    for (const [x, y] of [
      [3, 2],
      [4, 5],
      [6, 9],
      [5, 6],
    ] as const)
      data[(y * width + x) * 4 + 3] = 255
    expect(solidBox({ data, width, height })).toEqual({
      x: 3,
      y: 2,
      width: 4,
      height: 8,
    })
  })

  it("cleans faint background haze and solidifies foreground alpha", () => {
    const pixels = new Uint8ClampedArray([
      0, 0, 0, 10, 0, 0, 0, 114, 0, 0, 0, 220,
    ])
    cleanAlpha(pixels)
    expect(pixels[3]).toBe(0)
    expect(pixels[7]).toBeGreaterThan(100)
    expect(pixels[7]).toBeLessThan(160)
    expect(pixels[11]).toBe(255)
  })
})
