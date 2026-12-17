"use client"

import { useState } from "react"

import { ImageUploadDropzone } from "@/components/shared/image-upload-dropzone"
import {
  COMPLAINT_FACILITIES_BY_TYPE,
  COMPLAINT_FACILITY_TYPE_OPTIONS,
  COMPLAINT_TOPIC_OPTIONS,
} from "@/mocks/complaint.mock"
import type { ComplaintFacilityType } from "@/types/complaint.type"
import { complaintSubmissionSchema } from "@/validators/complaint.validator"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { useActionForm } from "@arogdisha/ui/hooks/use-action-form"
import {
  createFormActionSuccess,
  createValidationErrorState,
  extractFormStrings,
} from "@arogdisha/ui/lib/form-data"
import { Button } from "@arogdisha/ui/components/ui/button"
import type { FormActionState } from "@arogdisha/ui/types/form.type"

type ComplaintSubmissionFormProps = {
  readonly onClose: () => void
}

async function submitComplaintAction(
  _prevState: FormActionState<Record<string, string>>,
  formData: FormData,
): Promise<FormActionState<Record<string, string>>> {
  const rawInputs = extractFormStrings(formData)
  const parsed = complaintSubmissionSchema.safeParse(rawInputs)

  if (!parsed.success) {
    return createValidationErrorState<Record<string, string>>({
      fieldErrors: parsed.error.flatten().fieldErrors,
      inputs: rawInputs,
    })
  }

  return createFormActionSuccess({
    message:
      "আপনার অভিযোগ পর্যালোচনার জন্য জমা হয়েছে। আপনার পরিচয় জনসম্মুখে প্রকাশ করা হবে না।",
    inputs: rawInputs,
  })
}

export function ComplaintSubmissionForm({
  onClose,
}: ComplaintSubmissionFormProps) {
  const [facilityType, setFacilityType] = useState<ComplaintFacilityType | "">(
    "",
  )
  const [facilityId, setFacilityId] = useState("")
  const { state, submitWithTransition, pending } = useActionForm(
    submitComplaintAction,
  )

  const facilityOptions = facilityType
    ? COMPLAINT_FACILITIES_BY_TYPE[facilityType]
    : []

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-primary sm:text-2xl">
            অভিযোগ যোগ করুন
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            অভিযোগ জমা দিতে Google অ্যাকাউন্ট দিয়ে প্রবেশ করা প্রয়োজন;
            অভিযোগকারীর পরিচয় জনসম্মুখে দেখানো হয় না।
          </p>
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          বন্ধ করুন
        </Button>
      </div>

      {state.success ? (
        <div className="space-y-4">
          <FormAlert state={state} />
          <Button type="button" variant="outline" onClick={onClose}>
            ঠিক আছে
          </Button>
        </div>
      ) : (
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            submitWithTransition(new FormData(event.currentTarget))
          }}
          className="space-y-4"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <FormSelect
              id="complaint-facility-type"
              name="facilityType"
              label="প্রতিষ্ঠানের ধরন"
              placeholder="ধরন নির্বাচন করুন"
              options={COMPLAINT_FACILITY_TYPE_OPTIONS}
              value={facilityType}
              onValueChange={(value) => {
                setFacilityType(value as ComplaintFacilityType)
                setFacilityId("")
              }}
              error={state.errors?.facilityType}
              required
            />

            <FormSelect
              id="complaint-facility-id"
              name="facilityId"
              label="প্রতিষ্ঠানের নাম"
              placeholder={
                facilityType
                  ? "প্রতিষ্ঠান নির্বাচন করুন"
                  : "আগে প্রতিষ্ঠানের ধরন নির্বাচন করুন"
              }
              options={facilityOptions}
              value={facilityId}
              onValueChange={setFacilityId}
              error={state.errors?.facilityId}
              disabled={!facilityType}
              required
            />
          </div>

          {facilityId === "custom" ? (
            <FormInput
              id="complaint-custom-facility"
              name="customFacilityName"
              label="প্রতিষ্ঠানের নাম লিখুন"
              defaultValue={state.inputs?.customFacilityName ?? ""}
              placeholder="যেমন: সংশ্লিষ্ট প্রতিষ্ঠান বা কেন্দ্রের নাম"
              error={state.errors?.customFacilityName}
              required
            />
          ) : null}

          <div className="grid gap-4 sm:grid-cols-2">
            <FormSelect
              id="complaint-topic"
              name="topic"
              label="অভিযোগের বিষয়"
              placeholder="বিষয় নির্বাচন করুন"
              options={COMPLAINT_TOPIC_OPTIONS}
              defaultValue={state.inputs?.topic}
              error={state.errors?.topic}
              required
            />

            <FormInput
              id="complaint-incident-date"
              name="incidentDate"
              label="ঘটনার তারিখ (ঐচ্ছিক)"
              defaultValue={state.inputs?.incidentDate ?? ""}
              placeholder="যেমন: ১৬ ডিসেম্বর ২০২৬"
              error={state.errors?.incidentDate}
            />
          </div>

          <FormTextarea
            id="complaint-description"
            name="description"
            label="ঘটনার বিবরণ"
            rows={4}
            defaultValue={state.inputs?.description ?? ""}
            placeholder="কী ঘটেছে তা সংক্ষেপে ও স্পষ্টভাবে লিখুন (রোগীর ব্যক্তিগত তথ্য বা NID দেবেন না)..."
            error={state.errors?.description}
            required
          />

          <ImageUploadDropzone
            id="complaint-evidence-image"
            name="evidenceImage"
            label="প্রমাণ বা রসিদের ছবি (ঐচ্ছিক)"
            hint="রসিদ, প্রেসক্রিপশন বা নোটিশের ছবি (PNG, JPG বা WebP, সর্বোচ্চ ৫ MB)"
          />

          <FormInput
            id="complaint-evidence"
            name="evidenceNote"
            label="অতিরিক্ত নোট (ঐচ্ছিক)"
            defaultValue={state.inputs?.evidenceNote ?? ""}
            placeholder="যেমন: কাউন্টার নম্বর বা সময়"
            error={state.errors?.evidenceNote}
          />

          <FormAlert state={state} />

          <div className="flex flex-wrap items-center gap-3">
            <SubmitButton
              pending={pending}
              label="অভিযোগ জমা দিন"
              pendingLabel="জমা হচ্ছে..."
              size="lg"
            />
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={onClose}
            >
              বাতিল
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}

