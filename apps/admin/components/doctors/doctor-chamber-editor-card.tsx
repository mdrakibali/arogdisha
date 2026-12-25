"use client"

import { useActionState, useState } from "react"
import { Trash2 } from "lucide-react"
import type { AdminChamberItem } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Checkbox } from "@arogdisha/ui/components/ui/checkbox"

import { ChamberScheduleFields } from "@/components/doctors/chamber-schedule-fields"
import type { ChamberFacilityOption } from "@/types/admin.type"
import { saveChamber } from "@/actions/doctor.action"
import { ADMIN_AREA_FILTER_OPTIONS } from "@/constants/navigation.constant"
import type { AdminActionState } from "@/lib/admin-action"

export function DoctorChamberEditorCard({
  chamber,
  doctorId,
  index,
  onRemove,
  facilities,
}: {
  facilities: readonly ChamberFacilityOption[]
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
          <h3 className="text-lg font-bold text-primary">
            চেম্বার {toBengaliNumber(index + 1)}
          </h3>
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
      <DoctorChamberFields
        key={chamber?.version}
        chamber={chamber}
        index={index}
        fieldPrefix=""
        facilities={facilities}
      />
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
  facilities,
}: {
  chamber?: AdminChamberItem
  index: number
  fieldPrefix: string
  facilities: readonly ChamberFacilityOption[]
}) {
  const [area, setArea] = useState<string>(chamber?.upazilaSlug ?? "")
  const [facilityId, setFacilityId] = useState(chamber?.facilityId ?? "none")
  const [chamberName, setChamberName] = useState(chamber?.chamberName ?? "")
  const prefix = chamber?.id ?? `chamber-new-${index}`

  function selectFacility(id: string) {
    setFacilityId(id)
    const facility = facilities.find((item) => item.id === id)
    if (!facility) return
    setChamberName(facility.name)
    setArea(facility.upazila)
  }

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormSelect
          id={`${prefix}-facility-id`}
          name={`${fieldPrefix}facilityId`}
          label="কোন প্রতিষ্ঠানে বসেন"
          value={facilityId}
          onValueChange={selectFacility}
          options={[
            { value: "none", label: "তালিকায় নেই / ব্যক্তিগত চেম্বার" },
            ...facilities.map(({ id, name }) => ({ value: id, label: name })),
          ]}
          hint="বেছে নিলে ডাক্তার ওই ক্লিনিক বা হাসপাতালের পাতাতেও দেখাবে।"
        />
        <FormInput
          id={`${prefix}-facility`}
          name={`${fieldPrefix}facility`}
          label="চেম্বারের নাম"
          value={chamberName}
          onChange={(event) => setChamberName(event.target.value)}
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
          id={`${prefix}-phone`}
          name={`${fieldPrefix}phone`}
          type="tel"
          label="সিরিয়াল ফোন"
          defaultValue={chamber?.serialPhone ?? ""}
        />
        <FormInput
          id={`${prefix}-fee`}
          name={`${fieldPrefix}fee`}
          label="ভিজিট ফি, টাকা"
          inputMode="decimal"
          defaultValue={chamber?.visitFeeBdt ?? ""}
          hint="নিশ্চিত না হলে খালি রাখুন।"
        />
        <FormInput
          id={`${prefix}-source`}
          name={`${fieldPrefix}source`}
          label="তথ্যের উৎস ও তারিখ"
          placeholder="যেমন: ক্লিনিকে ফোন করে জানা, ২৫ ডিসেম্বর ২০২৬"
        />
      </div>
      <ChamberScheduleFields
        slots={chamber?.slots}
        name={`${fieldPrefix}slots`}
        idPrefix={`${prefix}-slot`}
      />
      <label className="flex items-center gap-2 text-sm">
        <Checkbox
          name={`${fieldPrefix}primary`}
          defaultChecked={chamber?.isPrimary ?? index === 0}
        />{" "}
        প্রাথমিক চেম্বার
      </label>
    </>
  )
}
