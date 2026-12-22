"use client"

import { useActionState, useState } from "react"
import { Trash2 } from "lucide-react"
import { WEEKDAY_LABEL_BN, type AdminChamberItem } from "@arogdisha/contracts"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { FormTimePicker } from "@arogdisha/ui/components/common/form-time-picker"
import { ImageUploadDropzone } from "@arogdisha/ui/components/common/image-upload-dropzone"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Checkbox } from "@arogdisha/ui/components/ui/checkbox"

import { saveChamber } from "@/actions/doctor.action"
import { ADMIN_AREA_FILTER_OPTIONS } from "@/constants/navigation.constant"
import type { AdminActionState } from "@/lib/admin-action"

export function DoctorChamberEditorCard({
  chamber,
  doctorId,
  index,
  onRemove,
}: {
  chamber?: AdminChamberItem
  doctorId: string
  index: number
  onRemove?: () => void
}) {
  const [state, formAction] = useActionState(
    saveChamber.bind(null, doctorId, chamber?.id),
    {
      status: "idle",
    } satisfies AdminActionState,
  )
  if (!chamber && state.savedId) return null

  return (
    <form
      action={formAction}
      className="space-y-4 rounded-xl border border-border bg-card p-6"
    >
      <input type="hidden" name="version" value={chamber?.version ?? ""} />
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h3 className="text-lg font-bold text-primary">চেম্বার {index + 1}</h3>
          <Badge
            variant="secondary"
            className={
              chamber?.isPrimary
                ? "bg-accent text-primary"
                : "bg-muted text-muted-foreground"
            }
          >
            {chamber?.isPrimary
              ? "প্রাথমিক"
              : chamber?.isActive === false
                ? "নিষ্ক্রিয়"
                : "অতিরিক্ত"}
          </Badge>
        </div>
        {onRemove && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="চেম্বার সরান"
            onClick={onRemove}
          >
            <Trash2 className="size-4 text-destructive" />
          </Button>
        )}
      </div>
      {state.message && (
        <FormAlert
          variant={state.status === "error" ? "error" : "success"}
          message={state.message}
        />
      )}
      <DoctorChamberFields chamber={chamber} index={index} fieldPrefix="" />
      <div className="flex flex-wrap gap-2">
        <SubmitButton label="চেম্বার সংরক্ষণ করুন" pendingLabel="সংরক্ষণ হচ্ছে..." />
        {chamber?.isActive && (
          <SubmitButton
            name="chamberIntent"
            value="deactivate"
            variant="outline"
            label="চেম্বার নিষ্ক্রিয় করুন"
            pendingLabel="সংরক্ষণ হচ্ছে..."
          />
        )}
      </div>
    </form>
  )
}

export function DoctorChamberFields({
  chamber,
  index,
  fieldPrefix,
}: {
  chamber?: AdminChamberItem
  index: number
  fieldPrefix: string
}) {
  const [area, setArea] = useState(chamber?.upazilaSlug ?? "")
  const prefix = chamber?.id ?? `chamber-new-${index}`
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormInput
          id={`${prefix}-facility`}
          name={`${fieldPrefix}facility`}
          label="প্রতিষ্ঠান / চেম্বার"
          defaultValue={chamber?.chamberName}
        />
        <FormSelect
          id={`${prefix}-area`}
          name={`${fieldPrefix}area`}
          label="এলাকা / উপজেলা"
          value={area}
          onValueChange={setArea}
          options={ADMIN_AREA_FILTER_OPTIONS.filter(
            ({ value }) => value !== "all",
          )}
        />
        <FormInput
          id={`${prefix}-days`}
          name={`${fieldPrefix}days`}
          label="বারসমূহ"
          placeholder="শনিবার, সোমবার"
          hint="সময়সূচি বদলাতে কমা দিয়ে পূর্ণ দিনের নাম লিখুন।"
        />
        <FormTimePicker
          id={`${prefix}-start`}
          name={`${fieldPrefix}start`}
          label="শুরুর সময়"
          defaultValue={chamber?.slots[0]?.startTimeDhaka.slice(0, 5)}
        />
        <FormTimePicker
          id={`${prefix}-end`}
          name={`${fieldPrefix}end`}
          label="শেষের সময়"
          defaultValue={chamber?.slots[0]?.endTimeDhaka.slice(0, 5)}
        />
        <FormInput
          id={`${prefix}-fee`}
          name={`${fieldPrefix}fee`}
          label="ভিজিট ফি"
          defaultValue={chamber?.visitFeeBdt ?? ""}
        />
        <FormInput
          id={`${prefix}-phone`}
          name={`${fieldPrefix}phone`}
          label="সিরিয়াল ফোন"
          defaultValue={chamber?.serialPhone ?? ""}
        />
        <FormInput
          id={`${prefix}-source`}
          name={`${fieldPrefix}source`}
          label="কার্যকর তারিখ ও উৎস"
          placeholder="সময়সূচির উৎস ও তারিখ"
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <Checkbox
          name={`${fieldPrefix}primary`}
          defaultChecked={chamber?.isPrimary ?? index === 0}
        />{" "}
        প্রাথমিক চেম্বার
      </label>
      {chamber?.slots.length ? (
        <ul className="text-sm text-muted-foreground">
          {chamber.slots.map((slot) => (
            <li key={slot.id}>
              {WEEKDAY_LABEL_BN[slot.weekday]} ·{" "}
              {slot.startTimeDhaka.slice(0, 5)}–{slot.endTimeDhaka.slice(0, 5)}
            </li>
          ))}
        </ul>
      ) : null}
      <ImageUploadDropzone
        id={`${prefix}-photos`}
        name={`${fieldPrefix}photos`}
        label="এই চেম্বারের ছবি (ঐচ্ছিক, একাধিক)"
        hint="চেম্বার বা সাইনবোর্ডের একাধিক ছবি (সর্বোচ্চ ৪টি)"
        multiple
        maxFiles={4}
      />
    </>
  )
}
