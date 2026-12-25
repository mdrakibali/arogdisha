"use client"

import { CONTRIBUTION_FIELD_LABELS } from "@arogdisha/contracts"
import type { UpazilaItem } from "@arogdisha/contracts"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

import { type ContributionField } from "@/constants/contribution-fields.constant"

export function FacilityBaseFields({
  fields,
  upazilas,
  state,
  labels,
}: {
  labels?: Partial<Record<ContributionField, string>>
  fields: readonly ContributionField[]
  upazilas: readonly UpazilaItem[]
  state: FormActionState<Record<string, string>>
}) {
  return (
    <div className="space-y-4">
      {fields.map((field) => {
        const props = {
          id: `facility-${field}`,
          name: field,
          label:
            labels?.[field] ??
            (field === "name"
              ? "প্রতিষ্ঠানের নাম"
              : CONTRIBUTION_FIELD_LABELS[field]),
          defaultValue: state.inputs?.[field],
          error: state.errors?.[field],
        }
        if (field === "upazilaSlug") {
          return (
            <FormSelect
              key={field}
              {...props}
              placeholder="উপজেলা নির্বাচন করুন"
              options={upazilas.map(({ slug, name }) => ({
                value: slug,
                label: name,
              }))}
            />
          )
        }
        if (field === "overview")
          return <FormTextarea key={field} {...props} rows={3} />
        return <FormInput key={field} {...props} required={field === "name"} />
      })}
    </div>
  )
}
