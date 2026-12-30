"use client"

import { useState } from "react"
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "cn"

import {
  BN_MONTHS,
  BN_WEEKDAYS,
  YEARS_PER_PAGE,
  firstYearOfPage,
  isoDate,
  monthCells,
  parseIso,
  stepCalendar,
  toBnDigits,
  todayIso,
  type CalendarView,
} from "../../lib/calendar"
import { Button } from "../ui/button"

const STEP_LABEL = {
  days: ["আগের মাস", "পরের মাস"],
  months: ["আগের বছর", "পরের বছর"],
  years: ["আগের বছরগুলো", "পরের বছরগুলো"],
} as const

function Cell({
  selected,
  current,
  className,
  ...props
}: React.ComponentProps<"button"> & {
  readonly selected: boolean
  /** Today, this month or this year. */
  readonly current: boolean
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-current={current ? "date" : undefined}
      className={cn(
        "flex h-10 w-full cursor-pointer items-center justify-center rounded-md text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-not-allowed disabled:text-muted-foreground disabled:opacity-50",
        selected
          ? "bg-action text-action-foreground"
          : "enabled:hover:bg-accent enabled:hover:text-primary",
        current && !selected && "ring-1 ring-action",
        className,
      )}
      {...props}
    />
  )
}

/**
 * Days first. The month name opens the months and the year above them opens
 * the years, so a date long ago takes a few taps.
 */
export function CalendarPanel({
  value,
  max,
  onSelect,
}: {
  readonly value: string
  /** The last day that can be chosen, as `YYYY-MM-DD`. */
  readonly max?: string
  readonly onSelect: (value: string) => void
}) {
  const chosen = parseIso(value)
  const now = parseIso(todayIso())
  const [view, setView] = useState<CalendarView>("days")
  const [shown, setShown] = useState(
    chosen ?? now ?? { year: new Date().getFullYear(), month: 0 },
  )
  const { year, month } = shown
  const firstYear = firstYearOfPage(year)
  const allows = (iso: string) => !max || iso <= max
  const title = {
    days: `${BN_MONTHS[month]} ${toBnDigits(year)}`,
    months: toBnDigits(year),
    years: `${toBnDigits(firstYear)} - ${toBnDigits(firstYear + YEARS_PER_PAGE - 1)}`,
  }[view]
  const after = stepCalendar(shown, view, 1)
  const nextStart =
    view === "days"
      ? isoDate(after.year, after.month, 1)
      : isoDate(
          view === "months" ? after.year : firstYearOfPage(after.year),
          0,
          1,
        )

  return (
    // As tall as a month with six weeks, so the views do not jump.
    <div className="min-h-[20.75rem] space-y-2">
      <div className="flex items-center justify-between gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setShown(stepCalendar(shown, view, -1))}
          aria-label={STEP_LABEL[view][0]}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </Button>
        {view === "years" ? (
          <p className="text-base font-semibold text-primary">{title}</p>
        ) : (
          <Button
            type="button"
            variant="ghost"
            onClick={() => setView(view === "days" ? "months" : "years")}
            aria-label={`${title}, ${view === "days" ? "মাস" : "বছর"} বদলান`}
            className="gap-1 text-base font-semibold text-primary"
          >
            {title}
            <ChevronDown className="size-4" aria-hidden="true" />
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={!allows(nextStart)}
          onClick={() => setShown(after)}
          aria-label={STEP_LABEL[view][1]}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>

      {view === "years" ? (
        <div className="grid grid-cols-3 gap-1.5">
          {Array.from({ length: YEARS_PER_PAGE }, (_, index) => {
            const item = firstYear + index
            return (
              <Cell
                key={item}
                selected={item === chosen?.year}
                current={item === now?.year}
                disabled={!allows(isoDate(item, 0, 1))}
                onClick={() => {
                  setShown({ year: item, month })
                  setView("months")
                }}
              >
                {toBnDigits(item)}
              </Cell>
            )
          })}
        </div>
      ) : null}

      {view === "months" ? (
        <div className="grid grid-cols-3 gap-1.5">
          {BN_MONTHS.map((name, index) => (
            <Cell
              key={name}
              selected={chosen?.year === year && chosen.month === index}
              current={now?.year === year && now.month === index}
              disabled={!allows(isoDate(year, index, 1))}
              onClick={() => {
                setShown({ year, month: index })
                setView("days")
              }}
            >
              {name}
            </Cell>
          ))}
        </div>
      ) : null}

      {view === "days" ? (
        <div className="grid grid-cols-7 gap-0.5">
          {BN_WEEKDAYS.map((day) => (
            <span
              key={day}
              className="py-1 text-center text-xs font-medium text-muted-foreground"
            >
              {day}
            </span>
          ))}
          {monthCells(shown).map((day, index) => {
            if (!day) return <span key={`before-${index}`} />
            const iso = isoDate(year, month, day)
            return (
              <Cell
                key={iso}
                selected={value === iso}
                current={iso === todayIso()}
                disabled={!allows(iso)}
                onClick={() => onSelect(iso)}
              >
                {toBnDigits(day)}
              </Cell>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
