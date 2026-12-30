import { describe, expect, it } from "vitest"

import { CARD_PALETTES, CARD_TEMPLATES } from "@/constants/donor-card.constant"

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
})
