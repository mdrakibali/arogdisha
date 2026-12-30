"use client"

import { useState } from "react"
import type {
  AdminAmbulanceItem,
  AdminFacilityDetail,
} from "@arogdisha/contracts"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { ImageUploadDropzone } from "@arogdisha/ui/components/common/image-upload-dropzone"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"

import { saveFacility } from "@/actions/facility.action"
import { AdminFacilityDetailFields } from "@/components/shared/admin-facility-detail-fields"
import { AdminCurrentPhoto } from "@/components/shared/admin-photo"
import { ADMIN_AREA_OPTIONS } from "@/constants/navigation.constant"
import { useAdminForm } from "@/lib/use-admin-form"

export type AdminFacilityInfoFormProps = {
  readonly nameLabel: string
  readonly namePlaceholder: string
  readonly codeLabel?: string
  readonly record?: AdminFacilityDetail | AdminAmbulanceItem
  readonly kind: AdminFacilityDetail["facilityType"] | "ambulance"
  /** The new pharmacy page can also add an ambulance. */
  readonly canChooseTransport?: boolean
}

export function AdminFacilityInfoForm({
  nameLabel,
  namePlaceholder,
  codeLabel = "DGHS / নিবন্ধন কোড",
  record,
  kind,
  canChooseTransport,
}: AdminFacilityInfoFormProps) {
  const [facilityKind, setFacilityKind] = useState(kind)
  const [status, setStatus] = useState(record?.publicationStatus ?? "DRAFT")
  const [area, setArea] = useState(record?.upazilaSlug ?? "sadar")
  const { state, pending, formProps } = useAdminForm(
    saveFacility.bind(null, facilityKind, record?.id),
  )
  const { errors } = state
  const facility = record && "facilityType" in record ? record : undefined
  const address =
    record && ("address" in record ? record.address : record.location?.address)
  const canPublish =
    record?.publicationStatus === "PUBLISHED" ||
    record?.verificationStatus === "VERIFIED"

  return (
    <form
      {...formProps}
      className="space-y-5 rounded-xl border border-border bg-card p-6"
    >
      {facility ? (
        <input type="hidden" name="version" value={facility.version} />
      ) : null}
      {state.message ? (
        <FormAlert
          variant={state.status === "success" ? "success" : "error"}
          message={state.message}
        />
      ) : null}

      {canChooseTransport ? (
        <FormSelect
          id="facility-kind"
          name="facilityKind"
          label="সেবার ধরন"
          placeholder="যেমন: ফার্মেসি"
          value={facilityKind}
          onValueChange={(value) => {
            if (value === "pharmacy" || value === "ambulance")
              setFacilityKind(value)
          }}
          options={[
            { value: "pharmacy", label: "ফার্মেসি" },
            { value: "ambulance", label: "অ্যাম্বুলেন্স" },
          ]}
        />
      ) : null}

      {/* A saved record loads its fields again and clears the note and photo. */}
      <div key={record?.updatedAt} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <FormInput
            id="facility-name"
            name="name"
            label={nameLabel}
            required
            defaultValue={record?.name ?? ""}
            placeholder={namePlaceholder}
            error={errors?.name}
          />
          <FormSelect
            id="facility-area"
            name="upazilaSlug"
            label="এলাকা / উপজেলা"
            required
            placeholder="যেমন: ঠাকুরগাঁও সদর"
            value={area}
            onValueChange={setArea}
            options={ADMIN_AREA_OPTIONS}
            error={errors?.upazilaSlug}
          />
        </div>

        <FormInput
          id="facility-address"
          name="address"
          label="ঠিকানা (ঐচ্ছিক)"
          defaultValue={address ?? ""}
          placeholder="যেমন: হাসপাতাল রোড, ঠাকুরগাঁও সদর"
          error={errors?.address}
        />

        <AdminFacilityDetailFields
          kind={facilityKind}
          record={record}
          codeLabel={codeLabel}
          errors={errors}
        />

        <FormTextarea
          id="facility-source-note"
          name="notes"
          label="তথ্যের উৎস (ঐচ্ছিক)"
          rows={3}
          placeholder="যেমন: DGHS ওয়েবসাইটের তালিকা, ২৫ ডিসেম্বর ২০২৬"
          hint={
            record?.sourceId
              ? "উৎস সংরক্ষিত আছে। নতুন উৎস দিলে এখানে লিখুন।"
              : undefined
          }
          error={errors?.notes}
        />

        {facilityKind === "ambulance" ? null : (
          <div className="space-y-3">
            <AdminCurrentPhoto fileId={facility?.photoFileId} />
            <ImageUploadDropzone
              id="facility-image-upload"
              name="facilityImage"
              label="প্রতিষ্ঠানের আসল ছবি (ঐচ্ছিক)"
              hint="ভবন বা সাইনবোর্ডের একটি ছবি (JPG, PNG বা WebP)। বড় ছবি নিজে থেকেই ছোট হয়ে যাবে।"
            />
          </div>
        )}
      </div>

      <FormSelect
        id="facility-publication"
        name="publicationStatus"
        label="প্রকাশনার অবস্থা"
        placeholder="যেমন: খসড়া"
        value={status}
        onValueChange={(value) => {
          if (
            value === "DRAFT" ||
            value === "PUBLISHED" ||
            value === "ARCHIVED"
          )
            setStatus(value)
        }}
        options={[
          { value: "DRAFT", label: "খসড়া" },
          ...(canPublish ? [{ value: "PUBLISHED", label: "প্রকাশিত" }] : []),
          ...(record?.publicationStatus === "ARCHIVED"
            ? [{ value: "ARCHIVED", label: "আর্কাইভ" }]
            : []),
        ]}
        hint={canPublish ? undefined : "যাচাই করার পর প্রকাশ করা যাবে।"}
        error={errors?.publicationStatus}
      />
      <SubmitButton
        pending={pending}
        label="সংরক্ষণ করুন"
        pendingLabel="সংরক্ষণ হচ্ছে..."
      />
    </form>
  )
}
