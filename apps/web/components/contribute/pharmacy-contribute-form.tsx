"use client"

import { useState } from "react"

import { ContributeSourceConsent } from "@/components/contribute/contribute-source-consent"
import { ContributeSuccessCard } from "@/components/contribute/contribute-success-card"
import { FacilityBaseFields } from "@/components/contribute/facility-base-fields"
import { createContributeAction } from "@/lib/contribute-action"
import { pharmacyContributeSchema } from "@/validators/contribute.validator"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { useActionForm } from "@arogdisha/ui/hooks/use-action-form"

const submitPharmacyAction = createContributeAction(
  pharmacyContributeSchema,
  "ফার্মেসি",
)

export function PharmacyContributeForm() {
  const [formKey, setFormKey] = useState(0)
  const [resetPending, setResetPending] = useState(false)
  const { state, submitWithTransition, pending } =
    useActionForm(submitPharmacyAction)

  function handleReset() {
    setResetPending(true)
    setFormKey((prev) => prev + 1)
  }

  if (state.success && !resetPending) {
    return (
      <ContributeSuccessCard
        entityName={state.inputs?.name || "ফার্মেসি"}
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
        fixedServiceTypeValue="pharmacy"
        fixedServiceTypeLabel="ফার্মেসি"
      />

      <FormInput
        id="pharmacy-dgda-license"
        name="dgdaLicense"
        label="প্রকাশিত ওষুধ বিক্রয় লাইসেন্স"
        defaultValue={state.inputs?.dgdaLicense ?? ""}
        placeholder="DGDA লাইসেন্সের তথ্য"
        error={state.errors?.dgdaLicense}
      />

      <FormInput
        id="pharmacy-weekly-hours"
        name="weeklyHours"
        label="সাপ্তাহিক খোলার সময়"
        defaultValue={state.inputs?.weeklyHours ?? ""}
        placeholder="প্রকাশিত দিন ও সময়"
        error={state.errors?.weeklyHours}
      />

      <ContributeSourceConsent state={state} pending={pending} />
    </form>
  )
}
