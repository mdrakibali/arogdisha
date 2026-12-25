import { describe, expect, it } from "vitest"
import type { Weekday } from "@arogdisha/contracts"

import { clockLabel, scheduleLines, todayInDhaka } from "@/lib/chamber-schedule"

const slot = (
  weekday: Weekday,
  start: string,
  end: string,
  isActive = true,
) => ({
  weekday,
  startTimeDhaka: start,
  endTimeDhaka: end,
  isActive,
})

describe("chamber schedule", () => {
  it("names the part of the day in Bengali", () => {
    expect(clockLabel("09:00:00")).toBe("সকাল ৯:০০")
    expect(clockLabel("12:05")).toBe("দুপুর ১২:০৫")
    expect(clockLabel("15:30:00")).toBe("বিকাল ৩:৩০")
    expect(clockLabel("20:00")).toBe("রাত ৮:০০")
    expect(clockLabel("00:00")).toBe("রাত ১২:০০")
  })

  it("joins consecutive days that share a time and skips inactive ones", () => {
    expect(
      scheduleLines([
        slot("SAT", "15:00", "20:00"),
        slot("SUN", "15:00", "20:00"),
        slot("MON", "15:00", "20:00"),
        slot("FRI", "10:00", "13:00"),
        slot("THU", "15:00", "20:00", false),
      ]),
    ).toEqual([
      { days: "শনিবার – সোমবার", time: "বিকাল ৩:০০ – রাত ৮:০০" },
      { days: "শুক্রবার", time: "সকাল ১০:০০ – দুপুর ১:০০" },
    ])
  })
})

describe("todayInDhaka", () => {
  it("uses the Dhaka date, not the server's", () => {
    // 19:30 UTC on Friday is already Saturday in Dhaka.
    expect(todayInDhaka(new Date("2026-12-25T19:30:00Z"))).toBe("SAT")
    expect(todayInDhaka(new Date("2026-12-25T10:00:00Z"))).toBe("FRI")
  })
})
