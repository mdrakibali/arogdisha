"use client"

import { useActionState, useState } from "react"
import { ArrowRight, CheckCircle2 } from "lucide-react"

import {
  submitCorrectionAction,
  type CorrectionActionState,
} from "@/actions/correction.action"
import { ImageUploadDropzone } from "@/components/shared/image-upload-dropzone"
import type { CorrectionTargetSnapshot } from "@/lib/correction-lookup"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"

type CorrectionFormProps = {
  readonly defaultTargetType?: string
  readonly defaultTargetName?: string
  readonly defaultFieldName?: string
  readonly snapshot?: CorrectionTargetSnapshot
}

const TARGET_TYPE_OPTIONS = [
  { value: "test-price", label: "পরীক্ষার মূল্য (Test Price)" },
  { value: "doctor", label: "ডাক্তার ও চেম্বার" },
  { value: "clinic", label: "ক্লিনিক ও ডায়াগনস্টিক" },
  { value: "hospital", label: "হাসপাতাল" },
  { value: "blood-bank", label: "ব্লাড ব্যাংক" },
  { value: "pharmacy", label: "ফার্মেসি" },
  { value: "ambulance", label: "অ্যাম্বুলেন্স" },
] as const

const FIELD_OPTIONS = [
  { value: "fee", label: "পরীক্ষার ফি / ভিজিট / ভাড়া" },
  { value: "phone", label: "ফোন নম্বর / যোগাযোগ" },
  { value: "schedule", label: "চেম্বার বা খোলার সময়সূচি" },
  { value: "address", label: "ঠিকানা / অবস্থান" },
  { value: "services", label: "সেবা বা বিভাগের তথ্য" },
  { value: "other", label: "অন্যান্য তথ্য" },
] as const

export function CorrectionForm({
  defaultTargetType = "test-price",
  defaultTargetName = "",
  defaultFieldName = "",
  snapshot,
}: CorrectionFormProps) {
  const resolvedName = snapshot?.targetName ?? defaultTargetName
  const resolvedType = snapshot?.targetType ?? defaultTargetType

  const initialState: CorrectionActionState = {
    status: "idle",
    inputs: {
      targetType: resolvedType,
      targetName: resolvedName,
      fieldName: defaultFieldName,
      previousValue: "",
      suggestedValue: "",
      sourceNote: "",
    },
  }

  const [state, formAction] = useActionState(submitCorrectionAction, initialState)
  const [targetType, setTargetType] = useState(
    state.inputs?.targetType ?? resolvedType,
  )
  const [fieldName, setFieldName] = useState(
    state.inputs?.fieldName ?? defaultFieldName,
  )

  const matchedSnapshotField = snapshot?.fields.find(
    (item) => item.key === fieldName,
  )
  const previousValue = matchedSnapshotField?.value ?? ""

  return (
    <div className="space-y-6">
      {snapshot ? (
        <div className="space-y-3 rounded-xl border border-border bg-muted/60 p-5">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-action">
              বর্তমান প্রকাশিত তথ্য
            </p>
            <h2 className="text-xl font-bold text-primary">
              {snapshot.targetName}
            </h2>
            <p className="text-sm text-muted-foreground">{snapshot.subtitle}</p>
          </div>
          <dl className="grid gap-3 border-t border-border pt-3 sm:grid-cols-2">
            {snapshot.fields.map((field) => (
              <div key={field.label} className="space-y-0.5">
                <dt className="text-xs font-medium text-muted-foreground">
                  {field.label}
                </dt>
                <dd className="text-sm font-semibold text-primary">
                  {field.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      <form
        action={formAction}
        className="space-y-5 rounded-xl border border-border bg-card p-6"
        noValidate
      >
        <input type="hidden" name="previousValue" value={previousValue} />

        {state.status === "success" && state.message ? (
          <div
            role="status"
            className="space-y-3 rounded-lg border border-action/30 bg-accent p-4 text-sm text-primary sm:text-base"
          >
            <div className="flex items-start gap-2.5 font-medium">
              <CheckCircle2
                className="mt-0.5 size-5 shrink-0 text-action"
                aria-hidden="true"
              />
              <span>{state.message}</span>
            </div>
            {state.submittedDiff ? (
              <div className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs sm:text-sm">
                <span className="text-muted-foreground line-through">
                  {state.submittedDiff.previousValue}
                </span>
                <ArrowRight className="size-3.5 text-action" aria-hidden="true" />
                <span className="font-semibold text-primary">
                  {state.submittedDiff.suggestedValue}
                </span>
              </div>
            ) : null}
          </div>
        ) : null}

        {state.status === "error" && state.message ? (
          <div
            role="alert"
            className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm font-medium text-destructive sm:text-base"
          >
            {state.message}
          </div>
        ) : null}

        <div className="grid gap-5 sm:grid-cols-2">
          <FormSelect
            id="correction-target-type"
            name="targetType"
            label="তথ্যের ধরন"
            required
            value={targetType}
            onValueChange={setTargetType}
            options={TARGET_TYPE_OPTIONS}
            placeholder="ধরন নির্বাচন করুন"
            error={state.errors?.targetType}
          />

          <FormSelect
            id="correction-field-name"
            name="fieldName"
            label="কোন তথ্য সংশোধন করতে চান"
            required
            value={fieldName}
            onValueChange={setFieldName}
            options={FIELD_OPTIONS}
            placeholder="তথ্যের অংশ নির্বাচন করুন"
            error={state.errors?.fieldName}
          />
        </div>

        <FormInput
          id="correction-target-name"
          name="targetName"
          label="প্রতিষ্ঠান, ডাক্তার বা পরীক্ষার নাম"
          required
          defaultValue={state.inputs?.targetName ?? resolvedName}
          placeholder="যেমন: আলফা ডায়াগনস্টিক — CBC পরীক্ষা"
          error={state.errors?.targetName}
        />

        {previousValue ? (
          <div className="rounded-lg border border-border bg-muted/50 px-4 py-2.5 text-sm">
            <span className="font-medium text-muted-foreground">
              বর্তমান প্রকাশিত মান:{" "}
            </span>
            <span className="font-semibold text-primary">{previousValue}</span>
          </div>
        ) : null}

        <FormTextarea
          id="correction-suggested-value"
          name="suggestedValue"
          label="সঠিক তথ্য কী হবে"
          required
          rows={3}
          defaultValue={state.inputs?.suggestedValue ?? ""}
          placeholder="বর্তমান সঠিক মূল্য, সময়সূচি, ফোন নম্বর বা ঠিকানা লিখুন।"
          error={state.errors?.suggestedValue}
        />

        <FormInput
          id="correction-source-note"
          name="sourceNote"
          label="তথ্যের উৎস"
          required
          defaultValue={state.inputs?.sourceNote ?? ""}
          placeholder="যেমন: প্রতিষ্ঠানের রসিদ, নোটিশ বোর্ড বা সরাসরি ফোন কল (তারিখসহ)"
          error={state.errors?.sourceNote}
        />

        <ImageUploadDropzone
          id="correction-proof-upload"
          name="proofImages"
          label="প্রমাণ বা রসিদের ছবি (ঐচ্ছিক)"
          hint="রসিদ, প্রেসক্রিপশন নয় এমন সাইনবোর্ড বা নোটিশ বোর্ডের ছবি দিতে পারেন।"
        />

        <div className="pt-1">
          <SubmitButton
            label="সংশোধন অনুরোধ পাঠান"
            pendingLabel="পাঠানো হচ্ছে..."
          />
        </div>
      </form>
    </div>
  )
}
