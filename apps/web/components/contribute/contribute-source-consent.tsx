"use client"

import Link from "next/link"
import { SourceNoteField } from "@/components/contribute/source-note-field"
import { TurnstileField } from "@/components/shared/turnstile-field"

import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormCheckbox } from "@arogdisha/ui/components/common/form-checkbox"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { Button } from "@arogdisha/ui/components/ui/button"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

type ContributeSourceConsentProps = {
  readonly state: FormActionState<Record<string, string>>
  readonly pending: boolean
  readonly submitLabel?: string
}

export function ContributeSourceConsent({
  state,
  pending,
  submitLabel = "পর্যালোচনার জন্য জমা দিন",
}: ContributeSourceConsentProps) {
  return (
    <div className="space-y-4">
      <SourceNoteField
        name="sourceText"
        defaultValue={state.inputs?.sourceText}
        error={state.errors?.sourceText}
      />

      <FormCheckbox
        id="contribute-consent"
        name="consent"
        label="তথ্য প্রকাশের অনুমতি আছে এবং তথ্যসমূহ সঠিক।"
        defaultChecked={state.inputs?.consent === "on"}
        error={state.errors?.consent}
        required
      />

      <TurnstileField action="contribution" key={state.timestamp} />
      <FormAlert state={state} />

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <SubmitButton
          pending={pending}
          label={submitLabel}
          pendingLabel="জমা হচ্ছে..."
          size="lg"
        />
        <Button
          type="button"
          variant="outline"
          size="lg"
          render={<Link href="/contribute" />}
        >
          ফিরে যান
        </Button>
      </div>
    </div>
  )
}
