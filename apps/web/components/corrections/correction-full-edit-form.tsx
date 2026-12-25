"use client"

import { CONTRIBUTION_FIELD_LABELS } from "@arogdisha/contracts"
import { useActionState } from "react"
import Link from "next/link"

import { TurnstileField } from "@/components/shared/turnstile-field"
import { type ContributionField } from "@/constants/contribution-fields.constant"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { createInitialFormState } from "@arogdisha/ui/lib/form-data"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

type State = FormActionState<Record<string, string>>

export function CorrectionFullEditForm({
  action,
  fields,
  name,
  values,
}: {
  action: (state: State, data: FormData) => Promise<State>
  fields: readonly ContributionField[]
  name: string
  values: Partial<Record<ContributionField, string>>
}) {
  const [state, submit, pending] = useActionState(
    action,
    createInitialFormState(),
  )
  return (
    <form
      action={submit}
      className="space-y-5 rounded-xl border border-border bg-card p-6"
    >
      <div className="space-y-1">
        <h2 className="text-lg font-bold text-primary">
          সকল তথ্য একসাথে সম্পাদনা: {name}
        </h2>
        <p className="text-sm text-muted-foreground">
          প্রকাশিত তথ্য আগে থেকেই দেওয়া আছে। যে তথ্যগুলো সংশোধন করতে চান সেগুলো
          পরিবর্তন করুন।
        </p>
      </div>
      <FormAlert state={state} />
      {state.success ? (
        <Link
          className="inline-block text-action underline"
          href={`/account/contributions/${encodeURIComponent(state.inputs?.id ?? "")}`}
        >
          প্রস্তাবের অবস্থা দেখুন
        </Link>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((field) => (
              <FormInput
                key={field}
                name={`edit.${field}`}
                label={CONTRIBUTION_FIELD_LABELS[field]}
                defaultValue={state.inputs?.[`edit.${field}`] ?? values[field]}
              />
            ))}
          </div>
          <FormTextarea
            name="sourceNote"
            label="প্রকাশিত উৎস"
            maxLength={300}
            required
            defaultValue={state.inputs?.sourceNote}
          />
          <TurnstileField action="correction" key={state.timestamp} />
          <SubmitButton
            pending={pending}
            label="পরিবর্তনের প্রস্তাব জমা দিন"
            pendingLabel="জমা হচ্ছে…"
          />
        </>
      )}
    </form>
  )
}
