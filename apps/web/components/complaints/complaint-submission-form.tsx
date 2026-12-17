"use client"

import { useActionState, useState } from "react"

import { submitComplaintAction } from "@/actions/complaint.action"
import { ImageUploadDropzone } from "@/components/shared/image-upload-dropzone"
import {
  COMPLAINT_FACILITIES_BY_TYPE,
  COMPLAINT_FACILITY_TYPE_OPTIONS,
  COMPLAINT_TOPIC_OPTIONS,
} from "@/mocks/complaint.mock"
import type { ComplaintFacilityType } from "@/types/complaint.type"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormDatePicker } from "@arogdisha/ui/components/common/form-date-picker"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { createInitialFormState } from "@arogdisha/ui/lib/form-data"
import { Button } from "@arogdisha/ui/components/ui/button"

type ComplaintSubmissionFormProps = {
  readonly onClose?: () => void
}

export function ComplaintSubmissionForm({
  onClose,
}: ComplaintSubmissionFormProps = {}) {
  const [facilityType, setFacilityType] = useState<ComplaintFacilityType | "">(
    "",
  )
  const [facilityId, setFacilityId] = useState("")
  const [state, formAction, pending] = useActionState(
    submitComplaintAction,
    createInitialFormState(),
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
            অভিযোগ জমা দিতে Google অ্যাকাউন্ট দিয়ে প্রবেশ করা প্রয়োজন; অভিযোগকারীর
            পরিচয় জনসম্মুখে দেখানো হয় না।
          </p>
        </div>
        {onClose ? (
          <Button type="button" variant="ghost" size="sm" onClick={onClose}>
            বন্ধ করুন
          </Button>
        ) : null}
      </div>

      {state.success ? (
        <div className="space-y-4">
          <FormAlert state={state} />
          {onClose ? (
            <Button type="button" variant="outline" onClick={onClose}>
              ঠিক আছে
            </Button>
          ) : null}
        </div>
      ) : (
        <form noValidate action={formAction} className="space-y-4">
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

            <FormDatePicker
              id="complaint-incident-date"
              name="incidentDate"
              label="ঘটনার তারিখ (ঐচ্ছিক)"
              defaultValue={state.inputs?.incidentDate ?? ""}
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
            label="প্রমাণ বা রসিদের ছবি (ঐচ্ছিক, একাধিক)"
            hint="রসিদ, প্রেসক্রিপশন নয় এমন সাইনবোর্ড বা নোটিশের ছবি (PNG, JPG বা WebP, সর্বোচ্চ ৫টি)"
            multiple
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
            {onClose ? (
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={onClose}
              >
                বাতিল
              </Button>
            ) : null}
          </div>
        </form>
      )}
    </div>
  )
}
