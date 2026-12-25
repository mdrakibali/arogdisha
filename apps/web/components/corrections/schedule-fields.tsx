"use client"

import { useState } from "react"
import { WEEKDAY_LABEL_BN, WeekdaySchema } from "@arogdisha/contracts"

import { DirectoryFilterSelect } from "@/components/shared/directory-filter-form"
import { FormTimePicker } from "@arogdisha/ui/components/common/form-time-picker"
import { Button } from "@arogdisha/ui/components/ui/button"

type Slot = { weekday: string; startTimeDhaka: string; endTimeDhaka: string }

export function ScheduleFields({ initial }: { initial: readonly Slot[] }) {
  const [rows, setRows] = useState(() =>
    initial.map((slot, key) => ({ key, slot })),
  )
  const [nextKey, setNextKey] = useState(initial.length)

  return (
    <fieldset className="space-y-3">
      <legend className="text-base font-semibold text-primary">
        সম্পূর্ণ সাপ্তাহিক সময়সূচি
      </legend>
      <p className="text-sm text-muted-foreground">
        এই তালিকাটি আগের সময়সূচি প্রতিস্থাপন করবে। সব সময় বাংলাদেশ সময়ে দিন।
      </p>
      {rows.map(({ key, slot }) => (
        <div
          key={key}
          className="grid items-end gap-3 rounded-lg border border-border bg-background p-3 sm:grid-cols-4"
        >
          <DirectoryFilterSelect
            name="slot.day"
            label="বার"
            value={slot?.weekday}
            options={WeekdaySchema.options.map((part) => ({
              value: part,
              label: WEEKDAY_LABEL_BN[part],
            }))}
          />
          <FormTimePicker
            id={`slot-start-${key}`}
            name="slot.start"
            label="শুরু"
            required
            defaultValue={slot?.startTimeDhaka}
          />
          <FormTimePicker
            id={`slot-end-${key}`}
            name="slot.end"
            label="শেষ"
            required
            defaultValue={slot?.endTimeDhaka}
          />
          <Button
            type="button"
            variant="outline"
            className="min-h-11 rounded-lg text-destructive hover:text-destructive"
            onClick={() =>
              setRows((prior) => prior.filter((row) => row.key !== key))
            }
          >
            সময় সরান
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        className="min-h-11 w-full rounded-lg sm:w-auto"
        disabled={rows.length >= 21}
        onClick={() => {
          setRows((prior) => [
            ...prior,
            {
              key: nextKey,
              slot: { weekday: "SAT", startTimeDhaka: "", endTimeDhaka: "" },
            },
          ])
          setNextKey(nextKey + 1)
        }}
      >
        + সময় যোগ করুন
      </Button>
    </fieldset>
  )
}
