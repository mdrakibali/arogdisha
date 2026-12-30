"use client"

import { useState } from "react"
import { CalendarDays } from "lucide-react"
import { cn } from "cn"

import { formatIso, todayIso } from "../../lib/calendar"
import { buildFieldDescribedBy, resolveFieldError } from "../../lib/form-data"
import { Button } from "../ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "../ui/field"
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover"
import { CalendarPanel } from "./calendar-panel"

export type FormDatePickerProps = {
  readonly id?: string
  readonly name: string
  readonly label?: string
  readonly value?: string
  readonly defaultValue?: string
  readonly onValueChange?: (value: string) => void
  /** The last day that can be chosen, as `YYYY-MM-DD`. */
  readonly max?: string
  readonly placeholder?: string
  readonly required?: boolean
  readonly error?: string | string[]
  readonly hint?: string
}

export function FormDatePicker({
  id,
  name,
  label,
  value: controlledValue,
  defaultValue = "",
  onValueChange,
  max,
  placeholder = "তারিখ বেছে নিন",
  required,
  error,
  hint,
}: FormDatePickerProps) {
  const [internalValue, setInternalValue] = useState(defaultValue)
  const [open, setOpen] = useState(false)
  const value = controlledValue ?? internalValue
  const resolvedError = resolveFieldError(error)
  const fieldId = id ?? name
  const { errorId, hintId, describedBy } = buildFieldDescribedBy({
    inputId: fieldId,
    resolvedError,
    hint,
  })
  const today = todayIso()

  function select(next: string) {
    if (controlledValue === undefined) setInternalValue(next)
    onValueChange?.(next)
    setOpen(false)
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
              aria-describedby={describedBy}
              className={cn(
                "flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-lg border border-input bg-background px-3 py-2 text-left text-sm transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
                value ? "text-foreground" : "text-muted-foreground",
              )}
            />
          }
        >
          <span className="truncate">
            {value ? formatIso(value) : placeholder}
          </span>
          <CalendarDays
            className="size-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
        </PopoverTrigger>

        <PopoverContent align="start" className="w-80 max-w-[calc(100vw-2rem)]">
          {/* Mounted with the popover, so it opens on the days every time. */}
          <CalendarPanel value={value} max={max} onSelect={select} />
          <div className="flex items-center justify-between border-t border-border pt-2">
            <Button
              type="button"
              variant="ghost"
              disabled={!value}
              onClick={() => select("")}
            >
              মুছুন
            </Button>
            <Button
              type="button"
              variant="ghost"
              disabled={max !== undefined && today > max}
              onClick={() => select(today)}
            >
              আজ
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      {hint && !resolvedError ? (
        <FieldDescription id={hintId}>{hint}</FieldDescription>
      ) : null}
      {resolvedError ? (
        <FieldError id={errorId} aria-live="polite">
          {resolvedError}
        </FieldError>
      ) : null}
    </Field>
  )
}
