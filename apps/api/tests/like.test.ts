import { describe, expect, it } from "vitest"

import { containsPattern, escapeLikePattern } from "../src/utils/like"

describe("LIKE pattern helpers", () => {
  it("escapes backslash, percent and underscore so they match literally", () => {
    expect(escapeLikePattern("100%_a\\b")).toBe("100\\%\\_a\\\\b")
    expect(escapeLikePattern("plain text")).toBe("plain text")
  })

  it("builds a normalized contains pattern", () => {
    expect(containsPattern("  Dr.   Rahim ")).toBe("%Dr. Rahim%")
    expect(containsPattern("50%")).toBe("%50\\%%")
    expect(containsPattern("%")).toBe("%\\%%")
  })

  it("returns undefined for empty input", () => {
    expect(containsPattern(undefined)).toBeUndefined()
    expect(containsPattern("   ")).toBeUndefined()
    expect(containsPattern(null)).toBeUndefined()
  })
})
