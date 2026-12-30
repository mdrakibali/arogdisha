import type { UpazilaItem } from "@arogdisha/contracts"

import type { GuidedField } from "@/components/contribute/field-guide"
import { RecordField } from "@/components/contribute/record-field"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

const HINTS: Partial<Record<GuidedField, string>> = {
  address: "ঠিকানা বা ফোন, অন্তত একটি দিন।",
  phonePrimary: "ঠিকানা বা ফোন, অন্তত একটি দিন।",
  publishedFareBdt: "জানা না থাকলে খালি রাখুন।",
}

export function FacilityBaseFields({
  fields,
  upazilas,
  state,
  labels,
}: {
  labels?: Partial<Record<GuidedField, string>>
  fields: readonly GuidedField[]
  upazilas: readonly UpazilaItem[]
  state: FormActionState<Record<string, string>>
}) {
  return (
    <div className="space-y-4">
      {fields.map((field) => (
        <RecordField
          key={field}
          id={`facility-${field}`}
          field={field}
          label={
            labels?.[field] ?? (field === "name" ? "প্রতিষ্ঠানের নাম" : undefined)
          }
          defaultValue={state.inputs?.[field]}
          error={state.errors?.[field]}
          hint={HINTS[field]}
          options={
            field === "upazilaSlug"
              ? upazilas.map(({ slug, name }) => ({ value: slug, label: name }))
              : undefined
          }
        />
      ))}
    </div>
  )
}
