"use client"

import { useActionState, useState } from "react"

import { submitDoctorAction } from "@/actions/contribute.action"
import { ContributeSourceConsent } from "@/components/contribute/contribute-source-consent"
import { ContributeSuccessCard } from "@/components/contribute/contribute-success-card"
import { DoctorChamberListFields } from "@/components/contribute/doctor-chamber-list-fields"
import { ImageUploadDropzone } from "@/components/shared/image-upload-dropzone"
import { DOCTOR_SPECIALTY_OPTIONS } from "@/mocks/contribute.mock"
import type { DoctorChamberDraft } from "@/types/contribute.type"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { createInitialFormState } from "@arogdisha/ui/lib/form-data"

function createChamberDraft(index: number): DoctorChamberDraft {
  return {
    id: `chamber-${index}-${Date.now()}`,
    facilityId: "",
    weekdays: [],
    startTime: "",
    endTime: "",
    serialPhone: "",
    visitFee: "",
    effectiveNote: "",
  }
}

export function DoctorContributeForm() {
  const [formKey, setFormKey] = useState(0)
  const [resetPending, setResetPending] = useState(false)
  const [chambers, setChambers] = useState<DoctorChamberDraft[]>([
    createChamberDraft(1),
  ])
  const [state, formAction, pending] = useActionState(
    submitDoctorAction,
    createInitialFormState(),
  )

  function handleReset() {
    setChambers([createChamberDraft(1)])
    setResetPending(true)
    setFormKey((prev) => prev + 1)
  }

  if (state.success && !resetPending) {
    return (
      <ContributeSuccessCard
        entityName={state.inputs?.doctorName || "ডাক্তার"}
        onSubmitAnother={handleReset}
      />
    )
  }

  return (
    <form
      key={formKey}
      noValidate
      action={formAction}
      onSubmit={() => setResetPending(false)}
      className="space-y-5"
    >
      <FormInput
        id="doctor-full-name"
        name="doctorName"
        label="ডাক্তারের পূর্ণ নাম"
        defaultValue={state.inputs?.doctorName ?? ""}
        placeholder="নাম লিখুন"
        error={state.errors?.doctorName}
        required
      />

      <FormInput
        id="doctor-bmdc"
        name="bmdcNumber"
        label="BMDC নিবন্ধন নম্বর"
        defaultValue={state.inputs?.bmdcNumber ?? ""}
        placeholder="প্রকাশিত নম্বর"
        error={state.errors?.bmdcNumber}
      />

      <FormSelect
        id="doctor-specialty"
        name="specialty"
        label="বিশেষজ্ঞ বিভাগ"
        placeholder="বিশেষজ্ঞ বিভাগ নির্বাচন করুন"
        options={DOCTOR_SPECIALTY_OPTIONS}
        defaultValue={state.inputs?.specialty}
        error={state.errors?.specialty}
        required
      />

      <FormInput
        id="doctor-degrees"
        name="degrees"
        label="শিক্ষাগত যোগ্যতা ও ডিগ্রি"
        defaultValue={state.inputs?.degrees ?? ""}
        placeholder="প্রকাশিত ডিগ্রি ও যোগ্যতা লিখুন"
        error={state.errors?.degrees}
      />

      <FormInput
        id="doctor-designation"
        name="designation"
        label="কর্মস্থল"
        defaultValue={state.inputs?.designation ?? ""}
        placeholder="প্রকাশিত কর্মস্থল"
        error={state.errors?.designation}
      />

      <ImageUploadDropzone
        id="doctor-photo"
        name="photoFile"
        label="ডাক্তারের ছবি বা প্রোফাইল লোগো (ঐচ্ছিক)"
        hint="প্রকাশের অনুমতিসহ ছবি বা লোগো (PNG, JPG বা WebP, সর্বোচ্চ ৫ MB)"
      />

      <ImageUploadDropzone
        id="doctor-chamber-photos"
        name="chamberPhotos"
        label="চেম্বার ও সাইনবোর্ডের ছবি (ঐচ্ছিক, একাধিক)"
        hint="চেম্বার, সাইনবোর্ড বা পরামর্শ পরিবেশের একাধিক ছবি দিতে পারেন (সর্বোচ্চ ৬টি)"
        multiple
        maxFiles={6}
      />

      <DoctorChamberListFields
        chambers={chambers}
        onAdd={() =>
          setChambers((prev) => [...prev, createChamberDraft(prev.length + 1)])
        }
        onRemove={(id) =>
          setChambers((prev) => prev.filter((item) => item.id !== id))
        }
        onUpdate={(id, patch) =>
          setChambers((prev) =>
            prev.map((chamber) =>
              chamber.id === id ? { ...chamber, ...patch } : chamber,
            ),
          )
        }
      />

      <ContributeSourceConsent state={state} pending={pending} />
    </form>
  )
}
