"use client"

import { CONTRIBUTION_FIELD_LABELS } from "@arogdisha/contracts"
import { useActionState, useState } from "react"
import Link from "next/link"
import type { ContributionSubmission } from "@arogdisha/contracts"

import { submitCorrectionAction } from "@/actions/correction.action"
import { MapLinkField } from "@/components/corrections/map-link-field"
import { ScheduleFields } from "@/components/corrections/schedule-fields"
import { TurnstileField } from "@/components/shared/turnstile-field"
import {
  correctionFields,
  type ContributionField,
} from "@/constants/contribution-fields.constant"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { createInitialFormState } from "@arogdisha/ui/lib/form-data"

type TargetType = NonNullable<ContributionSubmission["targetEntityType"]>

export function CorrectionForm({
  type,
  id,
  name,
  values,
  initialField,
  slots,
}: {
  type: TargetType
  id: string
  name: string
  values: Partial<Record<ContributionField, string>>
  initialField?: string
  slots: readonly {
    weekday: string
    startTimeDhaka: string
    endTimeDhaka: string
  }[]
}) {
  const fields: readonly ContributionField[] =
    type === "doctor_chamber"
      ? [...correctionFields[type], "slots"]
      : correctionFields[type]
  const [field, setField] = useState(
    fields.find((item) => item === initialField) ?? fields[0],
  )
  const [state, action, pending] = useActionState(
    submitCorrectionAction.bind(null, type, id),
    createInitialFormState(),
  )
  if (state.success)
    return (
      <div className="space-y-3">
        <FormAlert state={state} />
        <Link
          href={`/account/contributions/${encodeURIComponent(state.inputs?.id ?? "")}`}
          className="text-action underline"
        >
          প্রস্তাবের অবস্থা দেখুন
        </Link>
      </div>
    )

  return (
    <form
      action={action}
      className="space-y-4 rounded-xl border border-border bg-card p-6"
    >
      <h2 className="text-xl font-semibold text-primary">{name}</h2>
      <FormSelect
        id="correction-field"
        name="field"
        label="যে তথ্য সংশোধন করবেন"
        value={field}
        onValueChange={(value) =>
          setField(fields.find((item) => item === value) ?? fields[0])
        }
        options={fields.map((item) => ({
          value: item,
          label: CONTRIBUTION_FIELD_LABELS[item],
        }))}
      />
      {field === "slots" ? (
        <ScheduleFields initial={slots} />
      ) : (
        <>
          <p className="text-sm break-all text-muted-foreground">
            প্রকাশিত তথ্য · {values[field] ?? "প্রকাশিত মূল্য বা তথ্য নেই"}
          </p>
          {field === "googleMapsUrl" ? (
            <MapLinkField
              defaultValue={
                state.inputs?.field === field
                  ? state.inputs?.value
                  : values[field]
              }
            />
          ) : (
            <FormInput
              key={field}
              name="value"
              label="প্রস্তাবিত তথ্য"
              required
              defaultValue={
                state.inputs?.field === field
                  ? state.inputs?.value
                  : values[field]
              }
            />
          )}
          {field === "googleMapsUrl" ? (
            <FormInput
              name="address"
              label="প্রতিষ্ঠানের ঠিকানা"
              defaultValue={values.address}
              required
            />
          ) : null}
        </>
      )}
      <FormTextarea
        label="প্রকাশিত উৎস"
        name="sourceNote"
        defaultValue={state.inputs?.sourceNote}
        maxLength={300}
        required
      />
      <TurnstileField action="correction" key={state.timestamp} />
      <FormAlert state={state} />
      <SubmitButton
        label="সংশোধনের প্রস্তাব জমা দিন"
        pendingLabel="জমা হচ্ছে…"
        pending={pending}
      />
    </form>
  )
}
