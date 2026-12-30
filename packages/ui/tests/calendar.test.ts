import { describe, expect, it } from "vitest"

import {
  YEARS_PER_PAGE,
  firstYearOfPage,
  formatIso,
  isoDate,
  monthCells,
  parseIso,
  stepCalendar,
} from "../src/lib/calendar"

describe("calendar", () => {
  it("reads and writes days without a time zone", () => {
    expect(parseIso("2026-12-01")).toEqual({ year: 2026, month: 11, day: 1 })
    expect(isoDate(2026, 0, 5)).toBe("2026-01-05")
    expect(formatIso("2026-12-01")).toBe("১ ডিসেম্বর ২০২৬")
    expect(parseIso("2026-13-01")).toBeNull()
    expect(formatIso("soon")).toBe("soon")
  })

  it("starts a month under the right weekday", () => {
    const december = monthCells({ year: 2026, month: 11 })
    // 1 December 2026 is a Tuesday.
    expect(december.indexOf(1)).toBe(2)
    expect(december.at(-1)).toBe(31)
    expect(monthCells({ year: 2028, month: 1 }).at(-1)).toBe(29)
  })

  it("steps by what is on the screen", () => {
    const january = { year: 2026, month: 0 }
    expect(stepCalendar(january, "days", -1)).toEqual({ year: 2025, month: 11 })
    expect(stepCalendar(january, "months", 1)).toEqual({ year: 2027, month: 0 })
    expect(stepCalendar(january, "years", 1).year).toBe(2026 + YEARS_PER_PAGE)
    const first = firstYearOfPage(2026)
    expect(first).toBeLessThanOrEqual(2026)
    expect(first + YEARS_PER_PAGE).toBeGreaterThan(2026)
  })
})
