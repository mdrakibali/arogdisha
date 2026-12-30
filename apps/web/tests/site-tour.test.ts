import { afterEach, describe, expect, it, vi } from "vitest"

import { closeTour, tourClosed } from "../lib/site-tour"

afterEach(() => vi.unstubAllGlobals())

describe("guided tour", () => {
  it("is open for a newcomer and closed for good after the X", () => {
    const kept = new Map<string, string>()
    const localStorage = {
      getItem: (key: string) => kept.get(key) ?? null,
      setItem: (key: string, value: string) => void kept.set(key, value),
    }
    vi.stubGlobal("window", { localStorage })
    expect(tourClosed()).toBe(false)
    closeTour()
    expect(tourClosed()).toBe(true)
  })

  it("never nags in a browser that refuses storage", () => {
    vi.stubGlobal("window", {
      get localStorage(): Storage {
        throw new Error("refused")
      },
    })
    expect(() => closeTour()).not.toThrow()
    expect(tourClosed()).toBe(true)
  })
})
