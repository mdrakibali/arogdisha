"use client"

import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import {
  WEEKDAY_LABEL_BN,
  WeekdaySchema,
  type AdminChamberItem,
  type Weekday,
} from "@arogdisha/contracts"
import { FormTimePicker } from "@arogdisha/ui/components/common/form-time-picker"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Checkbox } from "@arogdisha/ui/components/ui/checkbox"
import {
  FieldError,
  FieldLegend,
  FieldSet,
} from "@arogdisha/ui/components/ui/field"

type TimeWindow = { id: string; days: Weekday[]; start: string; end: string }

/** Joins the days that share the same hours into one window. */
function groupSlots(slots: AdminChamberItem["slots"]): TimeWindow[] {
  const windows = new Map<string, TimeWindow>()
  for (const slot of slots.filter(({ isActive }) => isActive)) {
    const start = slot.startTimeDhaka.slice(0, 5)
    const end = slot.endTimeDhaka.slice(0, 5)
    const id = `${start}-${end}`
    const window = windows.get(id) ?? { id, days: [], start, end }
    window.days.push(slot.weekday)
    windows.set(id, window)
  }
  return [...windows.values()]
}

export function ChamberScheduleFields({
  slots = [],
  name,
  idPrefix,
  error,
}: {
  error?: string
  slots?: AdminChamberItem["slots"]
  name: string
  idPrefix: string
}) {
  const [windows, setWindows] = useState<TimeWindow[]>(() => {
    const saved = groupSlots(slots)
    return saved.length
      ? saved
      : [{ id: "first", days: [], start: "", end: "" }]
  })
  const [changed, setChanged] = useState(false)

  function update(rows: TimeWindow[]) {
    setChanged(true)
    setWindows(rows)
  }
  const patch = (id: string, value: Partial<TimeWindow>) =>
    update(windows.map((row) => (row.id === id ? { ...row, ...value } : row)))

  // A time without a day is sent with an empty weekday, so the server can say so.
  const payload = windows.flatMap(({ days, start, end }) =>
    (days.length || !(start || end) ? days : [""]).map((weekday) => ({
      weekday,
      startTimeDhaka: start,
      endTimeDhaka: end,
    })),
  )

  return (
    <div className="space-y-3">
      {/* Sent only after a change, so saving a phone number keeps the slots. */}
      {changed && (payload.length || slots.length) ? (
        <input type="hidden" name={name} value={JSON.stringify(payload)} />
      ) : null}
      {windows.map((window, index) => (
        <FieldSet
          key={window.id}
          className="space-y-3 rounded-lg border border-border bg-muted/40 p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <FieldLegend className="mb-0 text-sm font-semibold text-primary">
              {index === 0 ? "কোন কোন দিন বসেন" : "আরেকটি সময়"}
            </FieldLegend>
            {windows.length > 1 ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="এই সময়টি সরান"
                onClick={() =>
                  update(windows.filter(({ id }) => id !== window.id))
                }
              >
                <Trash2 className="size-4 text-destructive" />
              </Button>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            {WeekdaySchema.options.map((day) => (
              <label
                key={day}
                className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm font-medium transition-colors hover:border-action/50 has-data-checked:border-action has-data-checked:bg-accent"
              >
                <Checkbox
                  checked={window.days.includes(day)}
                  onCheckedChange={(checked) =>
                    patch(window.id, {
                      days: checked
                        ? [...window.days, day]
                        : window.days.filter((value) => value !== day),
                    })
                  }
                />
                {WEEKDAY_LABEL_BN[day]}
              </label>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <FormTimePicker
              id={`${idPrefix}-start-${window.id}`}
              name={`${idPrefix}-start-${window.id}`}
              label="শুরু"
              placeholder="যেমন: বিকাল ৪:০০"
              value={window.start}
              onValueChange={(start) => patch(window.id, { start })}
            />
            <FormTimePicker
              id={`${idPrefix}-end-${window.id}`}
              name={`${idPrefix}-end-${window.id}`}
              label="শেষ"
              placeholder="যেমন: রাত ৮:০০"
              value={window.end}
              onValueChange={(end) => patch(window.id, { end })}
            />
          </div>
        </FieldSet>
      ))}
      {error ? <FieldError aria-live="polite">{error}</FieldError> : null}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="gap-1.5 text-primary"
        disabled={windows.length >= 7}
        onClick={() =>
          update([
            ...windows,
            { id: crypto.randomUUID(), days: [], start: "", end: "" },
          ])
        }
      >
        <Plus className="size-4" aria-hidden="true" /> অন্য দিনের আলাদা সময়
      </Button>
    </div>
  )
}
