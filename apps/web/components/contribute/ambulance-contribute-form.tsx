"use client"

import { useState } from "react"

import { ContributeSourceConsent } from "@/components/contribute/contribute-source-consent"
import { ContributeSuccessCard } from "@/components/contribute/contribute-success-card"
import { FacilityBaseFields } from "@/components/contribute/facility-base-fields"
import { createContributeAction } from "@/lib/contribute-action"
import { ambulanceContributeSchema } from "@/validators/contribute.validator"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { useActionForm } from "@arogdisha/ui/hooks/use-action-form"

const submitAmbulanceAction = createContributeAction(
  ambulanceContributeSchema,
  "অ্যাম্বুলেন্স সেবা",
)

export function AmbulanceContributeForm() {
  const [formKey, setFormKey] = useState(0)
  const [resetPending, setResetPending] = useState(false)
  const { state, submitWithTransition, pending } = useActionForm(
    submitAmbulanceAction,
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
      onSubmit={(event) => {
        event.preventDefault()
        setResetPending(false)
        submitWithTransition(new FormData(event.currentTarget))
      }}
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
