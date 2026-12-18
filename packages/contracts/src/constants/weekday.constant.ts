import { z } from "zod"

export const WeekdaySchema = z.enum([
  "SAT",
  "SUN",
  "MON",
  "TUE",
  "WED",
  "THU",
  "FRI",
])

export type Weekday = z.infer<typeof WeekdaySchema>

export const WEEKDAY_LABEL_BN: Record<Weekday, string> = {
  SAT: "শনিবার",
  SUN: "রবিবার",
  MON: "সোমবার",
  TUE: "মঙ্গলবার",
  WED: "বুধবার",
  THU: "বৃহস্পতিবার",
  FRI: "শুক্রবার",
}

