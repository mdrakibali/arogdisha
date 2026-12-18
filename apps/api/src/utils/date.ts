import type { Weekday } from "@arogdisha/contracts"

export const BANGLADESH_TIMEZONE = "Asia/Dhaka" as const

const WEEKDAY_MAP: Record<string, Weekday> = {
  SATURDAY: "SAT",
  SUNDAY: "SUN",
  MONDAY: "MON",
  TUESDAY: "TUE",
  WEDNESDAY: "WED",
  THURSDAY: "THU",
  FRIDAY: "FRI",
}

export function getBangladeshDateString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: BANGLADESH_TIMEZONE,
  }).format(date)
}

export function getBangladeshWeekday(date: Date = new Date()): Weekday {
  const dayName = new Intl.DateTimeFormat("en-US", {
    timeZone: BANGLADESH_TIMEZONE,
    weekday: "long",
  })
    .format(date)
    .toUpperCase()

  return WEEKDAY_MAP[dayName] ?? "SAT"
}

