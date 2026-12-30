"use client"

import { CONTRIBUTION_FIELD_LABELS } from "@arogdisha/contracts"
import { useActionState, useState } from "react"
import Link from "next/link"
import type { ContributionSubmission } from "@arogdisha/contracts"

import { submitCorrectionAction } from "@/actions/correction.action"
import type { GuidedField } from "@/components/contribute/field-guide"
import { RecordField } from "@/components/contribute/record-field"
import { SourceNoteField } from "@/components/contribute/source-note-field"
import { ScheduleFields } from "@/components/corrections/schedule-fields"
import { ActionForm } from "@/components/shared/action-form"
import { TurnstileField } from "@/components/shared/turnstile-field"
import { correctionFields } from "@/constants/contribution-fields.constant"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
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
  values: Partial<Record<GuidedField, string>>
  initialField?: string
  slots: readonly {
    weekday: string
    startTimeDhaka: string
    endTimeDhaka: string
  }[]
}) {
  const fields: readonly (GuidedField | "slots")[] =
    type === "doctor_chamber"
      ? [...correctionFields[type], "slots"]
      : correctionFields[type]
  const [field, setField] = useState(
    fields.find((item) => item === initialField) ?? fields[0],
  )
  const [state, action, pending] = useActionState(
    submitCorrectionAction.bind(null, type, id, values, slots),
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
    <ActionForm
      action={action}
      state={state}
      className="max-w-3xl space-y-4 rounded-xl border border-border bg-card p-4 sm:p-6"
    >
      <h2 className="text-xl font-semibold text-primary">{name}</h2>
      <FormSelect
        id="correction-field"
        name="field"
        label="কোন তথ্য ঠিক করবেন"
        placeholder="একটি তথ্য বাছুন"
        value={field}
        onValueChange={(value) =>
          setField(fields.find((item) => item === value) ?? fields[0])
        }
        options={fields.map((item) => ({
          value: item,
          label: CONTRIBUTION_FIELD_LABELS[item],
        }))}
        error={state.errors?.field}
      />
      {field === "slots" ? (
        <ScheduleFields initial={slots} errors={state.errors} />
      ) : (
        <>
          <p className="text-sm break-words whitespace-pre-line text-muted-foreground">
            এখন আছে: {values[field] ?? "কোনো তথ্য নেই"}
          </p>
          <RecordField
            key={field}
            field={field}
            id="correction-value"
            name="value"
            label="সঠিক তথ্য"
            defaultValue={
              state.inputs?.field === field
                ? state.inputs?.value
                : values[field]
            }
            error={state.errors?.[field]}
          />
          {field === "googleMapsUrl" ? (
            <RecordField
              field="address"
              defaultValue={state.inputs?.address ?? values.address}
              error={state.errors?.address}
              hint="মানচিত্রের লিংকের সঙ্গে ঠিকানাও লাগবে।"
              required
            />
          ) : null}
        </>
      )}
      <SourceNoteField
        defaultValue={state.inputs?.sourceNote}
        error={state.errors?.sourceNote}
      />
      <TurnstileField action="correction" key={state.timestamp} />
      <FormAlert state={state} />
      <SubmitButton
        label="সংশোধনের প্রস্তাব জমা দিন"
        pendingLabel="জমা হচ্ছে…"
        pending={pending}
      />
    </ActionForm>
  )
}
