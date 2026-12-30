export const BN_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
] as const

export const BN_WEEKDAYS = [
  "রবি",
  "সোম",
  "মঙ্গল",
  "বুধ",
  "বৃহ",
  "শুক্র",
  "শনি",
] as const

export const YEARS_PER_PAGE = 12

/** Years, months and days a calendar can show, from large to small. */
export type CalendarView = "years" | "months" | "days"
export type CalendarMonth = { readonly year: number; readonly month: number }

const BN_DIGITS = "০১২৩৪৫৬৭৮৯"

export const toBnDigits = (input: number | string) =>
  String(input).replace(/\d/g, (digit) => BN_DIGITS[Number(digit)] ?? digit)

/** `month` counts from 0, as in `Date`. */
export const isoDate = (year: number, month: number, day: number) =>
  `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`

export function todayIso() {
  const now = new Date()
  return isoDate(now.getFullYear(), now.getMonth(), now.getDate())
}

/** Reads the parts itself: `new Date("2026-12-01")` is UTC, not this day. */
export function parseIso(iso: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!match) return null
  const [, year, month, day] = match.map(Number)
  if (!year || !month || !day || month > 12) return null
  return { year, month: month - 1, day }
}

export function formatIso(iso: string) {
  const date = parseIso(iso)
  return date
    ? `${toBnDigits(date.day)} ${BN_MONTHS[date.month]} ${toBnDigits(date.year)}`
    : iso
}

/** The days of a month in week rows, with nulls before the first. */
export function monthCells({ year, month }: CalendarMonth) {
  const before = new Date(year, month, 1).getDay()
  const days = new Date(year, month + 1, 0).getDate()
  return [
    ...Array.from({ length: before }, () => null),
    ...Array.from({ length: days }, (_, index) => index + 1),
  ]
}

export const firstYearOfPage = (year: number) => year - (year % YEARS_PER_PAGE)

/** One step in what the view shows: a month, a year, or a page of years. */
export function stepCalendar(
  { year, month }: CalendarMonth,
  view: CalendarView,
  step: 1 | -1,
): CalendarMonth {
  if (view === "years") return { year: year + step * YEARS_PER_PAGE, month }
  if (view === "months") return { year: year + step, month }
  const next = new Date(year, month + step, 1)
  return { year: next.getFullYear(), month: next.getMonth() }
}
