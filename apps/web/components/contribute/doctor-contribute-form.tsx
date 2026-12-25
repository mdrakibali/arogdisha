"use client"

import { CONTRIBUTION_FIELD_LABELS } from "@arogdisha/contracts"
import { DirectoryContributeForm } from "./directory-contribute-form"
import { DoctorChamberListFields } from "./doctor-chamber-list-fields"
import type { SelectOption } from "@/types/contribute.type"
import type { SpecialtyItem } from "@arogdisha/contracts"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

import { newContributionFields } from "@/constants/contribution-fields.constant"

export function DoctorContributeFields({
  specialties,
  state,
}: {
  specialties: readonly SpecialtyItem[]
  state: FormActionState<Record<string, string>>
}) {
  const [name, degrees, specialty, registration, workplace] =
    newContributionFields.doctor
  return (
    <>
      {[name, registration, specialty, degrees, workplace].map((field) => {
        const props = {
          id: `doctor-${field}`,
          name: field,
          label: CONTRIBUTION_FIELD_LABELS[field],
          defaultValue: state.inputs?.[field],
          error: state.errors?.[field],
        }
        return field === specialty ? (
          <FormSelect
            key={field}
            {...props}
            placeholder="বিশেষজ্ঞ বিভাগ নির্বাচন করুন"
            options={specialties.map(({ id, name }) => ({
              value: id,
              label: name,
            }))}
          />
        ) : (
          <FormInput
            key={field}
            {...props}
            required={field === name || field === degrees}
          />
        )
      })}
    </>
  )
}

export function DoctorContributeForm({
  specialties,
  facilities,
}: {
  specialties: readonly SpecialtyItem[]
  facilities: readonly SelectOption[]
}) {
  return (
    <DirectoryContributeForm
      category="doctor"
      fields={(state) => (
        <>
          <DoctorContributeFields specialties={specialties} state={state} />
          <DoctorChamberListFields facilities={facilities} />
        </>
      )}
    />
  )
}
