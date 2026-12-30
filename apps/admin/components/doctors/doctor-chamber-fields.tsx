"use client"

import { useState } from "react"
import type { AdminChamberItem } from "@arogdisha/contracts"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { Checkbox } from "@arogdisha/ui/components/ui/checkbox"

import { ChamberScheduleFields } from "@/components/doctors/chamber-schedule-fields"
import { ADMIN_AREA_OPTIONS } from "@/constants/navigation.constant"
import { nestedError } from "@/lib/form-errors"
import type { ChamberFacilityOption } from "@/types/admin.type"

export function DoctorChamberFields({
  chamber,
  index,
  fieldPrefix,
  facilities,
  errors,
}: {
  chamber?: AdminChamberItem
  index: number
  fieldPrefix: string
  facilities: readonly ChamberFacilityOption[]
  errors?: Record<string, string>
}) {
  const [area, setArea] = useState<string>(chamber?.upazilaSlug ?? "")
  const [facilityId, setFacilityId] = useState(chamber?.facilityId ?? "none")
  const [chamberName, setChamberName] = useState(chamber?.chamberName ?? "")
  const prefix = chamber?.id ?? `chamber-new-${index}`
  const saved = chamber?.facilityId
  const options = facilities.map(({ id, name }) => ({ value: id, label: name }))
  // The list is limited, so the saved place may be missing from it.
  if (saved && !facilities.some(({ id }) => id === saved))
    options.unshift({
      value: saved,
      label: chamber.facilityName ?? chamber.chamberName,
    })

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
            ...options,
          ]}
          placeholder="যেমন: আলফা ডায়াগনস্টিক সেন্টার"
          error={errors?.[`${fieldPrefix}facilityId`]}
          hint="বেছে নিলে ডাক্তার ওই ক্লিনিক বা হাসপাতালের পাতাতেও দেখাবে।"
        />
        <FormInput
          id={`${prefix}-facility`}
          name={`${fieldPrefix}chamberName`}
          required
          label="চেম্বারের নাম"
          value={chamberName}
          onChange={(event) => setChamberName(event.target.value)}
          placeholder="যেমন: আলফা ডায়াগনস্টিক সেন্টার"
          error={errors?.[`${fieldPrefix}chamberName`]}
        />
        <FormSelect
          id={`${prefix}-area`}
          name={`${fieldPrefix}upazilaSlug`}
          required
          label="এলাকা / উপজেলা"
          value={area}
          onValueChange={setArea}
          placeholder="যেমন: ঠাকুরগাঁও সদর"
          options={ADMIN_AREA_OPTIONS}
          error={errors?.[`${fieldPrefix}upazilaSlug`]}
        />
        <FormInput
          id={`${prefix}-phone`}
          name={`${fieldPrefix}serialPhone`}
          type="tel"
          label="সিরিয়াল ফোন (ঐচ্ছিক)"
          defaultValue={chamber?.serialPhone ?? ""}
          placeholder="যেমন: ০১৭১২-৩৪৫৬৭৮"
          error={errors?.[`${fieldPrefix}serialPhone`]}
        />
        <FormInput
          id={`${prefix}-fee`}
          name={`${fieldPrefix}visitFeeBdt`}
          label="ভিজিট ফি, টাকা (ঐচ্ছিক)"
          inputMode="decimal"
          defaultValue={chamber?.visitFeeBdt ?? ""}
          placeholder="যেমন: ৬০০"
          error={errors?.[`${fieldPrefix}visitFeeBdt`]}
          hint="নিশ্চিত না হলে খালি রাখুন।"
        />
        <FormInput
          id={`${prefix}-source`}
          name={`${fieldPrefix}notes`}
          label="তথ্যের উৎস ও তারিখ (ঐচ্ছিক)"
          error={errors?.[`${fieldPrefix}notes`]}
          placeholder="যেমন: ক্লিনিকে ফোন করে জানা, ২৫ ডিসেম্বর ২০২৬"
        />
      </div>
      <ChamberScheduleFields
        slots={chamber?.slots}
        name={`${fieldPrefix}slots`}
        idPrefix={`${prefix}-slot`}
        error={nestedError(errors, `${fieldPrefix}slots`)}
      />
      <label className="flex items-center gap-2 text-sm">
        <Checkbox
          name={`${fieldPrefix}isPrimary`}
          defaultChecked={chamber?.isPrimary ?? index === 0}
        />{" "}
        প্রাথমিক চেম্বার
      </label>
    </>
  )
}
