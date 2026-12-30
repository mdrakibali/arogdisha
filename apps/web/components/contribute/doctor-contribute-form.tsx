"use client"

import type { SpecialtyItem } from "@arogdisha/contracts"

import { DirectoryContributeForm } from "./directory-contribute-form"
import { DoctorChamberListFields } from "./doctor-chamber-list-fields"
import type { GuidedField } from "./field-guide"
import { RecordField } from "./record-field"
import type { SelectOption } from "@/types/contribute.type"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

const FIELDS: readonly GuidedField[] = [
  "fullName",
  "degrees",
  "specialtyIds",
  "bmdcRegistration",
  "workplace",
]

export function DoctorContributeFields({
  specialties,
  state,
}: {
  specialties: readonly SpecialtyItem[]
  state: FormActionState<Record<string, string>>
}) {
  return FIELDS.map((field) => (
    <RecordField
      key={field}
      id={`doctor-${field}`}
      field={field}
      defaultValue={state.inputs?.[field]}
      error={state.errors?.[field]}
      options={
        field === "specialtyIds"
          ? specialties.map(({ id, name }) => ({ value: id, label: name }))
          : undefined
      }
    />
  ))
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
          <DoctorChamberListFields
            facilities={facilities}
            errors={state.errors}
          />
        </>
      )}
    />
  )
}
