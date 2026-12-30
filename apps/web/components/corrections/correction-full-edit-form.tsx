"use client"

import Link from "next/link"
import { useActionState } from "react"

import type { GuidedField } from "@/components/contribute/field-guide"
import { RecordField } from "@/components/contribute/record-field"
import { SourceNoteField } from "@/components/contribute/source-note-field"
import { ActionForm } from "@/components/shared/action-form"
import { TurnstileField } from "@/components/shared/turnstile-field"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { createInitialFormState } from "@arogdisha/ui/lib/form-data"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

type State = FormActionState<Record<string, string>>

const FIELD_GROUPS: readonly {
  title: string
  fields: readonly GuidedField[]
}[] = [
  {
    title: "পরিচিতি",
    fields: [
      "name",
      "fullName",
      "chamberName",
      "title",
      "degrees",
      "workplace",
      "openingHours",
      "overview",
    ],
  },
  {
    title: "যোগাযোগ",
    fields: ["phonePrimary", "phoneSecondary", "serialPhone", "phone", "email"],
  },
  { title: "ঠিকানা ও ম্যাপ", fields: ["address", "googleMapsUrl"] },
  {
    title: "রেজিস্ট্রেশন",
    fields: ["licenseNo", "dghsCode", "bmdcRegistration"],
  },
  {
    title: "সেবা ও ভাড়া",
    fields: ["vehicleType", "coverageArea", "publishedFareBdt"],
  },
  { title: "ফি", fields: ["visitFeeBdt"] },
]

export function CorrectionFullEditForm({
  action,
  fields,
  name,
  values,
}: {
  action: (state: State, data: FormData) => Promise<State>
  fields: readonly GuidedField[]
  name: string
  values: Partial<Record<GuidedField, string>>
}) {
  const [state, submit, pending] = useActionState(
    action,
    createInitialFormState(),
  )
  const groups = FIELD_GROUPS.map((group) => ({
    ...group,
    fields: group.fields.filter((field) => fields.includes(field)),
  })).filter((group) => group.fields.length)

  if (state.success)
    return (
      <div className="space-y-3 rounded-xl border border-border bg-card p-4 sm:p-6">
        <FormAlert state={state} />
        <Link
          className="inline-block text-action underline"
          href={`/account/contributions/${encodeURIComponent(state.inputs?.id ?? "")}`}
        >
          প্রস্তাবের অবস্থা দেখুন
        </Link>
      </div>
    )

  return (
    <ActionForm
      action={submit}
      state={state}
      className="space-y-6 rounded-xl border border-border bg-card p-4 sm:p-6"
    >
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-primary">{name}</h2>
        <p className="text-base text-muted-foreground">
          যেটি ভুল বা খালি, শুধু সেটি ঠিক করুন। বাকিগুলো যেমন আছে তেমনই থাকবে। যা
          জানেন না, তা খালি রাখুন।
        </p>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        {groups.map((group) => (
          <section
            key={group.title}
            aria-label={group.title}
            className="min-w-0 space-y-4 rounded-lg border border-border bg-background p-4 sm:p-5"
          >
            <h3 className="text-lg font-bold text-primary">{group.title}</h3>
            {group.fields.map((field) => (
              <RecordField
                key={field}
                field={field}
                name={`edit.${field}`}
                label={
                  field === "overview" ? "প্রতিষ্ঠান সম্পর্কে কিছু কথা" : undefined
                }
                defaultValue={state.inputs?.[`edit.${field}`] ?? values[field]}
                error={state.errors?.[field]}
              />
            ))}
          </section>
        ))}
      </div>

      <div className="space-y-4">
        <SourceNoteField
          defaultValue={state.inputs?.sourceNote}
          error={state.errors?.sourceNote}
        />
        <TurnstileField action="correction" key={state.timestamp} />
        <FormAlert state={state} />
        <SubmitButton
          pending={pending}
          label="পরিবর্তনের প্রস্তাব জমা দিন"
          pendingLabel="জমা হচ্ছে…"
          size="lg"
        />
      </div>
    </ActionForm>
  )
}
