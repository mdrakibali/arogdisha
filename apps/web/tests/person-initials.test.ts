import { describe, expect, it } from "vitest"

import { personInitials } from "../lib/person-initials"

describe("personInitials", () => {
  it.each([
    ["ডা. মোঃ আব্দুল করিম", "আক"],
    ["Dr. Md. Rahim Uddin", "RU"],
    ["অধ্যাপক ডাঃ শিরীন আক্তার", "শিআ"],
    ["ডা. করিম", "ক"],
  ])("skips titles in %s", (name, initials) => {
    expect(personInitials(name)).toBe(initials)
  })

  it("falls back to the full name when only titles are left", () => {
    expect(personInitials("ডা. মোঃ")).not.toBe("")
  })
})
