import {
  WEEKDAY_LABEL_BN,
  WeekdaySchema,
  type Weekday,
} from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"

/** The weekday in Thakurgaon now, wherever the server runs. */
export function todayInDhaka(now = new Date()): Weekday {
  const name = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    timeZone: "Asia/Dhaka",
  }).format(now)
  return WeekdaySchema.parse(name.toUpperCase())
}

type Slot = {
  weekday: Weekday
  startTimeDhaka: string
  endTimeDhaka: string
  isActive: boolean
}

/** "15:30:00" becomes "বিকাল ৩:৩০". */
export function clockLabel(time: string) {
  const [hour = 0, minute = 0] = time.split(":").map(Number)
  const part =
    hour < 4
      ? "রাত"
      : hour < 6
        ? "ভোর"
        : hour < 12
          ? "সকাল"
          : hour < 15
            ? "দুপুর"
            : hour < 18
              ? "বিকাল"
              : hour < 20
                ? "সন্ধ্যা"
                : "রাত"
  return `${part} ${toBengaliNumber(hour % 12 || 12)}:${toBengaliNumber(
    String(minute).padStart(2, "0"),
  )}`
}

function dayLabel(days: readonly Weekday[]) {
  const order = WeekdaySchema.options
  if (days.length === order.length) return "প্রতিদিন"
  const positions = days.map((day) => order.indexOf(day)).sort((a, b) => a - b)
  const [first = 0] = positions
  const last = positions.at(-1) ?? first
  const name = (position: number) => WEEKDAY_LABEL_BN[order[position]]
  return positions.length > 2 && last - first === positions.length - 1
    ? `${name(first)} – ${name(last)}`
    : positions.map(name).join(", ")
}

/** One line for each distinct time, with the days that share it. */
export function scheduleLines(slots: readonly Slot[]) {
  const groups = new Map<string, Weekday[]>()
  for (const slot of slots) {
    if (!slot.isActive) continue
    const time = `${clockLabel(slot.startTimeDhaka)} – ${clockLabel(slot.endTimeDhaka)}`
    groups.set(time, [...(groups.get(time) ?? []), slot.weekday])
  }
  return [...groups].map(([time, days]) => ({ time, days: dayLabel(days) }))
}
