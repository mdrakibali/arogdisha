import { WEEKDAY_LABEL_BN, WeekdaySchema } from "@arogdisha/contracts"

import { toggleFilterValue } from "@/lib/filter-utils"
import type { DoctorChamberDraft, SelectOption } from "@/types/contribute.type"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { FormTimePicker } from "@arogdisha/ui/components/common/form-time-picker"
import { Checkbox } from "@arogdisha/ui/components/ui/checkbox"
import {
  FieldError,
  FieldLegend,
  FieldSet,
} from "@arogdisha/ui/components/ui/field"

export function DoctorChamberFields({
  chamber,
  facilities,
  errorOf,
  onUpdate,
}: {
  chamber: DoctorChamberDraft
  facilities: readonly SelectOption[]
  errorOf: (field: string) => string[] | undefined
  onUpdate: (patch: Partial<DoctorChamberDraft>) => void
}) {
  const dayError = errorOf("weekdays")
  return (
    <>
      <FormSelect
        id={`${chamber.id}-facility`}
        name={`${chamber.id}-facility`}
        label="কোন প্রতিষ্ঠানে বসেন"
        placeholder="হাসপাতাল বা ক্লিনিক বাছুন"
        hint="প্রতিষ্ঠানটি তালিকায় না থাকলে এই চেম্বার খালি রাখুন।"
        options={facilities}
        value={chamber.facilityId}
        onValueChange={(facilityId) => onUpdate({ facilityId })}
        error={errorOf("facilityId")}
      />

      <FieldSet className="space-y-2">
        <FieldLegend>কোন কোন দিন বসেন (জানা থাকলে)</FieldLegend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {WeekdaySchema.options.map((day) => (
            <label
              key={day}
              className="flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-2.5 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <Checkbox
                checked={chamber.weekdays.includes(day)}
                onCheckedChange={() =>
                  onUpdate({
                    weekdays: toggleFilterValue(chamber.weekdays, day),
                  })
                }
              />
              <span>{WEEKDAY_LABEL_BN[day]}</span>
            </label>
          ))}
        </div>
        {dayError ? (
          <FieldError aria-live="polite">{dayError[0]}</FieldError>
        ) : null}
      </FieldSet>

      <div className="grid gap-3 sm:grid-cols-2">
        <FormTimePicker
          id={`${chamber.id}-start`}
          name={`${chamber.id}-start`}
          label="কখন শুরু"
          value={chamber.startTime}
          onValueChange={(startTime) => onUpdate({ startTime })}
        />
        <FormTimePicker
          id={`${chamber.id}-end`}
          name={`${chamber.id}-end`}
          label="কখন শেষ"
          value={chamber.endTime}
          onValueChange={(endTime) => onUpdate({ endTime })}
          error={errorOf("time")}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <FormInput
          id={`${chamber.id}-phone`}
          label="সিরিয়াল ফোন"
          inputMode="tel"
          value={chamber.serialPhone}
          onChange={(event) => onUpdate({ serialPhone: event.target.value })}
          placeholder="যেমন: ০১৭১২-৩৪৫৬৭৮"
          error={errorOf("serialPhone")}
        />
        <FormInput
          id={`${chamber.id}-fee`}
          label="ভিজিট ফি (৳)"
          inputMode="decimal"
          value={chamber.visitFee}
          onChange={(event) => onUpdate({ visitFee: event.target.value })}
          placeholder="যেমন: ৫০০"
          hint="জানা না থাকলে খালি রাখুন।"
          error={errorOf("visitFeeBdt")}
        />
      </div>

      <FormInput
        id={`${chamber.id}-effective`}
        label="এই চেম্বারের তথ্য কোথায় পেলেন (ঐচ্ছিক)"
        value={chamber.effectiveNote}
        onChange={(event) => onUpdate({ effectiveNote: event.target.value })}
        placeholder="যেমন: চেম্বারের নোটিশ, এই মাসের"
        error={errorOf("evidence")}
      />
    </>
  )
}
