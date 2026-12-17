"use client"

import { ImageUploadDropzone } from "@/components/shared/image-upload-dropzone"
import { CONTRIBUTE_UPAZILA_OPTIONS } from "@/mocks/contribute.mock"
import type { SelectOption } from "@/types/contribute.type"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { Field, FieldLabel } from "@arogdisha/ui/components/ui/field"
import type { FormFieldErrors } from "@arogdisha/ui/types/form.type"

type FacilityBaseFieldsProps = {
  readonly errors?: FormFieldErrors<Record<string, string>>
  readonly inputs?: Partial<Record<string, string>>
  readonly serviceTypeOptions?: readonly SelectOption[]
  readonly fixedServiceTypeValue?: string
  readonly fixedServiceTypeLabel?: string
  readonly contactLabel?: string
}

export function FacilityBaseFields({
  errors,
  inputs,
  serviceTypeOptions,
  fixedServiceTypeValue,
  fixedServiceTypeLabel,
  contactLabel = "প্রকাশিত ফোন ও সময়সূচি",
}: FacilityBaseFieldsProps) {
  return (
    <div className="space-y-4">
      <FormInput
        id="facility-name"
        name="name"
        label="প্রতিষ্ঠানের নাম"
        defaultValue={inputs?.name ?? ""}
        placeholder="নাম লিখুন"
        error={errors?.name}
        required
      />

      {fixedServiceTypeLabel && fixedServiceTypeValue ? (
        <Field>
          <FieldLabel htmlFor="facility-service-type">
            <span>সেবার ধরন</span>
            <span className="text-destructive" aria-hidden="true">
              *
            </span>
          </FieldLabel>
          <input
            type="hidden"
            name="serviceType"
            value={fixedServiceTypeValue}
          />
          <div
            id="facility-service-type"
            className="flex min-h-11 items-center rounded-lg border border-border bg-muted px-3 text-base font-medium text-primary"
          >
            {fixedServiceTypeLabel}
          </div>
        </Field>
      ) : (
        <FormSelect
          id="facility-service-type"
          name="serviceType"
          label="সেবার ধরন"
          placeholder="সেবার ধরন নির্বাচন করুন"
          options={serviceTypeOptions ?? []}
          defaultValue={inputs?.serviceType}
          error={errors?.serviceType}
          required
        />
      )}

      <FormInput
        id="facility-license"
        name="licenseNumber"
        label="নিবন্ধন / লাইসেন্স"
        defaultValue={inputs?.licenseNumber ?? ""}
        placeholder="প্রকাশিত নম্বর"
        error={errors?.licenseNumber}
      />

      <FormSelect
        id="facility-upazila"
        name="upazila"
        label="উপজেলা"
        placeholder="উপজেলা নির্বাচন করুন"
        options={CONTRIBUTE_UPAZILA_OPTIONS}
        defaultValue={inputs?.upazila}
        error={errors?.upazila}
        required
      />

      <FormInput
        id="facility-address"
        name="address"
        label="বিস্তারিত ঠিকানা"
        defaultValue={inputs?.address ?? ""}
        placeholder="রাস্তা, এলাকা, ভবন ও ঠিকানা লিখুন"
        error={errors?.address}
      />

      <FormInput
        id="facility-contact"
        name="contactAndHours"
        label={contactLabel}
        defaultValue={inputs?.contactAndHours ?? ""}
        placeholder="যোগাযোগ"
        error={errors?.contactAndHours}
      />

      <FormInput
        id="facility-maps"
        name="mapsUrl"
        label="Google Maps লিংক"
        defaultValue={inputs?.mapsUrl ?? ""}
        placeholder="প্রতিষ্ঠানের সঠিক অবস্থান"
        error={errors?.mapsUrl}
      />

      <ImageUploadDropzone
        id="facility-photo"
        name="photoFile"
        label="প্রতিষ্ঠানের ছবি (ঐচ্ছিক)"
        hint="প্রকাশের অনুমতিসহ একাধিক ছবি (PNG, JPG বা WebP, সর্বোচ্চ ৫টি)"
        multiple
        maxFiles={5}
      />
    </div>
  )
}
