"use client"

import { useActionState, useState } from "react"
import { CheckCircle2 } from "lucide-react"

import {
  submitCorrectionAction,
  type CorrectionActionState,
} from "@/actions/correction.action"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"

type CorrectionFormProps = {
  readonly defaultTargetType?: string
  readonly defaultTargetName?: string
  readonly defaultFieldName?: string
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
}: CorrectionFormProps) {
  const initialState: CorrectionActionState = {
    status: "idle",
    inputs: {
      targetType: defaultTargetType,
      targetName: defaultTargetName,
      fieldName: defaultFieldName,
      suggestedValue: "",
      sourceNote: "",
    },
  }

  const [state, formAction] = useActionState(
    submitCorrectionAction,
    initialState,
  )
  const [targetType, setTargetType] = useState(
    state.inputs?.targetType ?? defaultTargetType,
  )
  const [fieldName, setFieldName] = useState(
    state.inputs?.fieldName ?? defaultFieldName,
  )

  return (
    <form
      action={formAction}
      className="space-y-5 rounded-xl border border-border bg-card p-6"
      noValidate
    >
      {state.status === "success" && state.message ? (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-action/30 bg-accent p-4 text-sm font-medium text-primary sm:text-base"
        >
          <CheckCircle2
            className="mt-0.5 size-5 shrink-0 text-action"
            aria-hidden="true"
          />
          <span>{state.message}</span>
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
        defaultValue={state.inputs?.targetName ?? defaultTargetName}
        placeholder="যেমন: আলফা ডায়াগনস্টিক — CBC পরীক্ষা"
        error={state.errors?.targetName}
      />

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

      <div className="pt-1">
        <SubmitButton
          label="সংশোধন অনুরোধ পাঠান"
          pendingLabel="পাঠানো হচ্ছে..."
        />
      </div>
    </form>
  )
}
