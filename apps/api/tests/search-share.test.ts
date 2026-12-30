import { describe, expect, it } from "vitest"

import { shareResults } from "../src/modules/search/search.service"

describe("shareResults", () => {
  const places = Array.from({ length: 10 }, (_, index) => `place ${index}`)

  it("leaves room for the small groups", () => {
    const shown = shareResults([places, ["doctor"], ["test"]], 10)
    expect(shown).toHaveLength(10)
    expect(shown.slice(-2)).toEqual(["doctor", "test"])
  })

  it("gives everything when there is room", () => {
    expect(shareResults([["a"], [], ["b", "c"]], 10)).toEqual(["a", "b", "c"])
    expect(shareResults([], 10)).toEqual([])
  })
})
