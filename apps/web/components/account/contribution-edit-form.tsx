"use client"

import { z } from "zod"
import { DoctorChamberListFields } from "@/components/contribute/doctor-chamber-list-fields"
import { ServiceFeeListFields } from "@/components/contribute/service-fee-list-fields"

import { ConfirmActionDialog } from "@arogdisha/ui/components/common/confirm-action-dialog"
import { Button } from "@arogdisha/ui/components/ui/button"

import { useActionState, useRef } from "react"
import {
  CONTRIBUTION_FIELD_LABELS,
  AdminChamberInputSchema,
  ContributionChamberSchema,
  ContributionClinicServiceSchema,
  type ContributionDetail,
} from "@arogdisha/contracts"

import {
  updateContributionAction,
  withdrawContributionAction,
} from "@/actions/contribute.action"
import { ScheduleFields } from "@/components/corrections/schedule-fields"
import { DirectoryFilterSelect } from "@/components/shared/directory-filter-form"
import { TurnstileField } from "@/components/shared/turnstile-field"
import {
  correctionFields,
  newContributionFields,
} from "@/constants/contribution-fields.constant"
import { FormCheckbox } from "@arogdisha/ui/components/common/form-checkbox"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { createInitialFormState } from "@arogdisha/ui/lib/form-data"

type Option = { value: string; label: string }

export function ContributionEditForm({
  item,
  upazilas,
  specialties,
  facilities,
  tests,
}: {
  item: ContributionDetail
  upazilas: Option[]
  specialties: Option[]
  facilities?: Option[]
  tests?: Option[]
}) {
  const withdrawForm = useRef<HTMLFormElement>(null)
  const [edit, update, editing] = useActionState(
    updateContributionAction,
    createInitialFormState(),
  )
  const [remove, withdraw, removing] = useActionState(
    withdrawContributionAction,
    createInitialFormState(),
  )
  const fields =
    item.targetEntityType &&
    Object.hasOwn(correctionFields, item.targetEntityType)
      ? correctionFields[item.targetEntityType as keyof typeof correctionFields]
      : item.category !== "correction"
        ? newContributionFields[item.category]
        : []
  const slots = AdminChamberInputSchema.shape.slots.safeParse(
    item.proposedPayload.slots,
  )
  const chambers = z
    .array(ContributionChamberSchema)
    .safeParse(item.proposedPayload.chambers)
  const services = z
    .array(ContributionClinicServiceSchema)
    .safeParse(item.proposedPayload.services)
  return (
    <div className="space-y-4">
      <details>
        <summary className="cursor-pointer text-action">
          প্রস্তাব সম্পাদনা করুন
        </summary>
        <form action={update} className="mt-3 space-y-3">
          <input type="hidden" name="id" value={item.id} />
          <input type="hidden" name="version" value={item.version} />
          {fields.map((field) => {
            const value = item.proposedPayload[field]
            const name = `payload.${field}`
            if (
              field === "specialtyIds" &&
              Array.isArray(value) &&
              value.length > 1
            )
              return null
            if (field === "upazilaSlug" || field === "specialtyIds") {
              const selected = Array.isArray(value) ? value[0] : value
              const options = field === "upazilaSlug" ? upazilas : specialties
              return (
                <DirectoryFilterSelect
                  key={field}
                  name={name}
                  label={CONTRIBUTION_FIELD_LABELS[field]}
                  value={typeof selected === "string" ? selected : ""}
                  options={[{ value: "", label: "নির্বাচন করুন" }, ...options]}
                />
              )
            }
            return (
              <FormInput
                key={field}
                label={CONTRIBUTION_FIELD_LABELS[field]}
                name={name}
                defaultValue={
                  typeof value === "string" || typeof value === "number"
                    ? String(value)
                    : ""
                }
              />
            )
          })}
          {item.targetEntityType === "doctor_chamber" &&
          slots.success &&
          Array.isArray(item.proposedPayload.slots) ? (
            <>
              <input type="hidden" name="includeSlots" value="yes" />
              <ScheduleFields
                initial={slots.data.filter((slot) => slot.isActive)}
              />
            </>
          ) : null}
          {!item.targetEntityType &&
          item.category === "doctor" &&
          facilities ? (
            <DoctorChamberListFields
              facilities={facilities}
              initial={chambers.data}
            />
          ) : null}
          {!item.targetEntityType &&
          (item.category === "clinic" || item.category === "blood_bank") ? (
            <ServiceFeeListFields
              title="সেবা ও ফি"
              description="পর্যালোচনাধীন সেবা ও ফি হালনাগাদ করুন।"
              tests={tests}
              initial={services.data}
            />
          ) : null}
          <FormTextarea
            label="প্রকাশিত উৎস"
            name="sourceNote"
            maxLength={300}
            defaultValue={item.sourceNote ?? ""}
          />
          {item.conflict ? (
            <>
              <input
                type="hidden"
                name="targetVersion"
                value={item.currentTargetVersion ?? ""}
              />
              <FormCheckbox
                id="contribution-confirm-rebase"
                name="confirmRebase"
                label="প্রকাশিত রেকর্ডের বর্তমান সংস্করণ দেখে সংশোধনটি আবার জমা দিচ্ছি।"
                required
              />
            </>
          ) : null}
          <TurnstileField action="correction" key={edit.timestamp} />
          <FormAlert state={edit} />
          <SubmitButton
            label="পরিবর্তন জমা দিন"
            pendingLabel="জমা হচ্ছে…"
            pending={editing || removing}
          />
        </form>
      </details>
      <form action={withdraw} ref={withdrawForm} className="space-y-3">
        <input name="id" type="hidden" value={item.id} />
        <FormAlert state={remove} />
        <ConfirmActionDialog
          trigger={
            <Button
              type="button"
              variant="destructive"
              disabled={removing || editing}
            >
              অবদান প্রত্যাহার করুন
            </Button>
          }
          title="অবদান প্রত্যাহার করুন"
          description="পর্যালোচনা থেকে এই প্রস্তাবটি প্রত্যাহার করতে চান?"
          confirmLabel="নিশ্চিত করুন"
          variant="destructive"
          onConfirm={() => withdrawForm.current?.requestSubmit()}
        />
      </form>
    </div>
  )
}
