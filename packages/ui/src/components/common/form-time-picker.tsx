"use client"

import { useState } from "react"
import { Clock } from "lucide-react"

import { cn } from "cn"
import { resolveFieldError } from "../../lib/form-data"
import { Button } from "../ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "../ui/field"
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover"

export type FormTimePickerProps = {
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

const HOURS = [
  "01",
  "02",
  "03",
  "04",
  "05",
  "06",
  "07",
  "08",
  "09",
  "10",
  "11",
  "12",
] as const
const MINUTES = ["00", "15", "30", "45"] as const
const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"] as const

function toBnDigits(input: string): string {
  return input.replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d)
}

function parse24Hour(val: string): {
  hour12: string
  minute: string
  period: "AM" | "PM"
} {
  const [hStr, mStr] = val.split(":")
  const h = Number(hStr)
  if (Number.isNaN(h)) return { hour12: "04", minute: "00", period: "PM" }
  const period: "AM" | "PM" = h >= 12 ? "PM" : "AM"
  const h12 = h % 12 === 0 ? 12 : h % 12
  return {
    hour12: String(h12).padStart(2, "0"),
    // Kept as stored, even between the offered steps, so 10:20 never shows 10:00.
    minute: /^[0-5]\d$/.test(mStr ?? "") ? mStr : "00",
    period,
  }
}

function to24Hour(hour12: string, minute: string, period: "AM" | "PM"): string {
  let h = Number(hour12) % 12
  if (period === "PM") h += 12
  return `${String(h).padStart(2, "0")}:${minute}`
}

function formatDisplayTime(val: string): string {
  const { hour12, minute, period } = parse24Hour(val)
  return `${toBnDigits(hour12)}:${toBnDigits(minute)} ${period === "AM" ? "সকাল/পূর্বাহ্ণ" : "বিকাল/অপরাহ্ণ"}`
}

export function FormTimePicker({
  id,
  name,
  label,
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  placeholder = "সময় নির্বাচন করুন",
  required,
  error,
  hint,
}: FormTimePickerProps) {
  const [internalValue, setInternalValue] = useState(defaultValue)
  const value = controlledValue ?? internalValue
  const [open, setOpen] = useState(false)

  const parsed = parse24Hour(value || "16:00")
  const resolvedError = resolveFieldError(error)
  const fieldId = id ?? name

  function update(nextHour: string, nextMin: string, nextPeriod: "AM" | "PM") {
    const next = to24Hour(nextHour, nextMin, nextPeriod)
    if (controlledValue === undefined) setInternalValue(next)
    onValueChange?.(next)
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
            {value ? formatDisplayTime(value) : placeholder}
          </span>
          <Clock
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        </PopoverTrigger>

        <PopoverContent align="start" className="w-64 space-y-3 p-3">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-muted-foreground">ঘণ্টা</p>
            <div className="grid grid-cols-6 gap-1">
              {HOURS.map((h) => (
                <button
                  key={h}
                  type="button"
                  onClick={() => update(h, parsed.minute, parsed.period)}
                  className={cn(
                    "h-8 cursor-pointer rounded-md text-xs font-medium",
                    parsed.hour12 === h && value
                      ? "bg-action text-action-foreground"
                      : "hover:bg-accent hover:text-primary",
                  )}
                >
                  {toBnDigits(h)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-muted-foreground">মিনিট</p>
            <div className="grid grid-cols-4 gap-1">
              {MINUTES.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => update(parsed.hour12, m, parsed.period)}
                  className={cn(
                    "h-8 cursor-pointer rounded-md text-xs font-medium",
                    parsed.minute === m && value
                      ? "bg-action text-action-foreground"
                      : "hover:bg-accent hover:text-primary",
                  )}
                >
                  {toBnDigits(m)}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            {(["AM", "PM"] as const).map((p) => (
              <Button
                key={p}
                type="button"
                size="sm"
                variant={parsed.period === p && value ? "action" : "outline"}
                onClick={() => update(parsed.hour12, parsed.minute, p)}
              >
                {p === "AM" ? "সকাল (AM)" : "বিকাল/রাত (PM)"}
              </Button>
            ))}
          </div>

          <div className="flex justify-end border-t border-border pt-2">
            <Button
              type="button"
              size="xs"
              variant="ghost"
              onClick={() => setOpen(false)}
            >
              সম্পন্ন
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
