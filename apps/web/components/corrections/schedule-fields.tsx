"use client"

import { useState } from "react"
import { WEEKDAY_LABEL_BN, WeekdaySchema } from "@arogdisha/contracts"

import { DirectoryFilterSelect } from "@/components/shared/directory-filter-form"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { Button } from "@arogdisha/ui/components/ui/button"

type Slot = { weekday: string; startTimeDhaka: string; endTimeDhaka: string }

export function ScheduleFields({ initial }: { initial: readonly Slot[] }) {
  const [rows, setRows] = useState(() =>
    initial.map((slot, key) => ({ key, slot })),
  )
  const [nextKey, setNextKey] = useState(initial.length)
  return (
    <fieldset className="space-y-3">
      <legend className="font-semibold text-primary">
        সম্পূর্ণ সাপ্তাহিক সময়সূচি
      </legend>
      <p className="text-sm text-muted-foreground">
        এই তালিকাটি আগের সময়সূচি প্রতিস্থাপন করবে। সব সময় বাংলাদেশ সময়ে দিন।
      </p>
      {rows.map(({ key, slot }) => (
        <div
          key={key}
          className="grid items-end gap-2 rounded-lg border border-border p-3 sm:grid-cols-4"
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
          <FormInput
            type="time"
            name="slot.start"
            label="শুরু"
            required
            defaultValue={slot?.startTimeDhaka}
          />
          <FormInput
            type="time"
            name="slot.end"
            label="শেষ"
            required
            defaultValue={slot?.endTimeDhaka}
          />
          <Button
            type="button"
            variant="outline"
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
        সময় যোগ করুন
      </Button>
    </fieldset>
  )
}
