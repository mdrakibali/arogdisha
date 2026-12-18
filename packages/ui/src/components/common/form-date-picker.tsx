"use client"

import { useMemo, useState } from "react"
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "cn"
import { resolveFieldError } from "../../lib/form-data"
import { Button } from "../ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "../ui/field"
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover"

export type FormDatePickerProps = {
  readonly id?: string
  readonly name: string
  readonly label?: string
  readonly value?: string
  readonly defaultValue?: string
  readonly onValueChange?: (value: string) => void
  readonly placeholder?: string
  readonly required?: boolean
  readonly error?: string | string[]
  readonly hint?: string
}

const BN_MONTHS = [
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

const BN_WEEKDAYS = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র", "শনি"] as const
const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"] as const

function toBnDigits(input: number | string): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d)
}

function formatDisplayDate(iso: string): string {
  const parts = iso.split("-").map(Number)
  if (parts.length !== 3 || parts.some(Number.isNaN)) return iso
  const [y, m, d] = parts
  return `${toBnDigits(d)} ${BN_MONTHS[(m ?? 1) - 1] ?? ""} ${toBnDigits(y)}`
}

export function FormDatePicker({
  id,
  name,
  label,
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  placeholder = "তারিখ নির্বাচন করুন",
  required,
  error,
  hint,
}: FormDatePickerProps) {
  const [internalValue, setInternalValue] = useState(defaultValue)
  const value = controlledValue ?? internalValue
  const [open, setOpen] = useState(false)

  const initialDate = value ? new Date(value) : new Date()
  const [viewYear, setViewYear] = useState(
    Number.isNaN(initialDate.getTime())
      ? new Date().getFullYear()
      : initialDate.getFullYear(),
  )
  const [viewMonth, setViewMonth] = useState(
    Number.isNaN(initialDate.getTime())
      ? new Date().getMonth()
      : initialDate.getMonth(),
  )

  const resolvedError = resolveFieldError(error)
  const fieldId = id ?? name

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay()
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
    const cells: (number | null)[] = Array.from(
      { length: firstDay },
      () => null,
    )
    for (let d = 1; d <= daysInMonth; d++) cells.push(d)
    return cells
  }, [viewYear, viewMonth])

  function selectDate(nextValue: string) {
    if (controlledValue === undefined) setInternalValue(nextValue)
    onValueChange?.(nextValue)
    setOpen(false)
  }

  function prevMonth() {
    if (viewMonth === 0) {
      setViewMonth(11)
      setViewYear((y) => y - 1)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewMonth(0)
      setViewYear((y) => y + 1)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  return (
    <Field data-invalid={resolvedError ? "true" : undefined}>
      {label ? (
        <FieldLabel htmlFor={fieldId}>
          <span>{label}</span>
          {required ? (
            <span className="text-destructive" aria-hidden="true">
              *
            </span>
          ) : null}
        </FieldLabel>
      ) : null}

      <input type="hidden" name={name} value={value} />

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <button
              id={fieldId}
              type="button"
              aria-invalid={resolvedError ? "true" : undefined}
              className={cn(
                "flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-input bg-background px-3 py-2 text-left text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                value ? "text-foreground" : "text-muted-foreground",
              )}
            />
          }
        >
          <span className="truncate">
            {value ? formatDisplayDate(value) : placeholder}
          </span>
          <CalendarDays
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        </PopoverTrigger>

        <PopoverContent align="start" className="w-72 p-3">
          <div className="flex items-center justify-between pb-2">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={prevMonth}
              aria-label="আগের মাস"
            >
              <ChevronLeft className="size-4" />
            </Button>
            <p className="text-sm font-semibold text-primary">
              {BN_MONTHS[viewMonth]} {toBnDigits(viewYear)}
            </p>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={nextMonth}
              aria-label="পরের মাস"
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-muted-foreground">
            {BN_WEEKDAYS.map((day) => (
              <span key={day} className="py-1">
                {day}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 pt-1">
            {calendarCells.map((day, idx) => {
              if (!day) return <span key={`empty-${idx}`} />
              const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
              const selected = value === iso
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => selectDate(iso)}
                  className={cn(
                    "h-8 w-full cursor-pointer rounded-md text-xs font-medium transition-colors",
                    selected
                      ? "bg-action text-action-foreground"
                      : "hover:bg-accent hover:text-primary",
                  )}
                >
                  {toBnDigits(day)}
                </button>
              )
            })}
          </div>

          <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => selectDate("")}
            >
              মুছুন
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() => {
                const now = new Date()
                const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`
                selectDate(iso)
              }}
            >
              আজ
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      {hint && !resolvedError ? (
        <FieldDescription>{hint}</FieldDescription>
      ) : null}
      {resolvedError ? (
        <FieldError aria-live="polite">{resolvedError}</FieldError>
      ) : null}
    </Field>
  )
}
