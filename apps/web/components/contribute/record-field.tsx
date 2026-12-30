import { CONTRIBUTION_FIELD_LABELS } from "@arogdisha/contracts"

import {
  FIELD_GUIDE,
  REQUIRED_FIELDS,
  type GuidedField,
} from "@/components/contribute/field-guide"
import type { SelectOption } from "@/types/contribute.type"
import { MapPointField } from "@arogdisha/ui/components/common/map-point-field"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"

const INPUT_MODES: Partial<Record<GuidedField, "tel" | "email" | "decimal">> = {
  phonePrimary: "tel",
  phoneSecondary: "tel",
  serialPhone: "tel",
  phone: "tel",
  email: "email",
  publishedFareBdt: "decimal",
  visitFeeBdt: "decimal",
  serviceFeeBdt: "decimal",
  feeBdt: "decimal",
  priceBdt: "decimal",
}

export function RecordField({
  field,
  name = field,
  id = name,
  label = CONTRIBUTION_FIELD_LABELS[field],
  required = REQUIRED_FIELDS.has(field),
  options,
  ...props
}: {
  field: GuidedField
  name?: string
  id?: string
  label?: string
  defaultValue?: string
  error?: string[]
  hint?: string
  required?: boolean
  options?: readonly SelectOption[]
}) {
  const shared = {
    ...props,
    id,
    name,
    label,
    required,
    placeholder: FIELD_GUIDE[field].placeholder,
  }
  if (options) return <FormSelect {...shared} options={options} />
  if (field === "googleMapsUrl") return <MapPointField {...shared} />
  if (field === "overview")
    return <FormTextarea {...shared} rows={4} maxLength={1000} />
  return <FormInput {...shared} inputMode={INPUT_MODES[field]} />
}
