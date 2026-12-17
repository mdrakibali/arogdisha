"use client"

import { useActionState, useState } from "react"

import { submitAmbulanceAction } from "@/actions/contribute.action"
import { ContributeSourceConsent } from "@/components/contribute/contribute-source-consent"
import { ContributeSuccessCard } from "@/components/contribute/contribute-success-card"
import { FacilityBaseFields } from "@/components/contribute/facility-base-fields"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { createInitialFormState } from "@arogdisha/ui/lib/form-data"

export function AmbulanceContributeForm() {
  const [formKey, setFormKey] = useState(0)
  const [resetPending, setResetPending] = useState(false)
  const [state, formAction, pending] = useActionState(
    submitAmbulanceAction,
    createInitialFormState(),
  )

  function handleReset() {
    setResetPending(true)
    setFormKey((prev) => prev + 1)
  }

  if (state.success && !resetPending) {
    return (
      <ContributeSuccessCard
        entityName={state.inputs?.name || "অ্যাম্বুলেন্স সেবা"}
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
      <FacilityBaseFields
        errors={state.errors}
        inputs={state.inputs}
        fixedServiceTypeValue="ambulance"
        fixedServiceTypeLabel="অ্যাম্বুলেন্স"
      />

      <FormInput
        id="ambulance-coverage-area"
        name="coverageArea"
        label="সেবার এলাকা"
        defaultValue={state.inputs?.coverageArea ?? ""}
        placeholder="ঠাকুরগাঁওয়ের সেবা এলাকা"
        error={state.errors?.coverageArea}
      />

      <FormInput
        id="ambulance-fare-contact"
        name="publishedFareOrContact"
        label="প্রকাশিত ভাড়া / যোগাযোগ"
        defaultValue={state.inputs?.publishedFareOrContact ?? ""}
        placeholder="ভাড়া নিশ্চিত না হলে তথ্য নেই"
        error={state.errors?.publishedFareOrContact}
      />

      <ContributeSourceConsent state={state} pending={pending} />
    </form>
  )
}
