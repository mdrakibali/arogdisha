"use client"

import { useState } from "react"

import { ContributeSourceConsent } from "@/components/contribute/contribute-source-consent"
import { ContributeSuccessCard } from "@/components/contribute/contribute-success-card"
import { FacilityBaseFields } from "@/components/contribute/facility-base-fields"
import { ServiceFeeListFields } from "@/components/contribute/service-fee-list-fields"
import { createContributeAction } from "@/lib/contribute-action"
import { BLOOD_BANK_SERVICE_TYPE_OPTIONS } from "@/mocks/contribute.mock"
import type { ServiceFeeDraft } from "@/types/contribute.type"
import { facilityContributeSchema } from "@/validators/contribute.validator"
import { useActionForm } from "@arogdisha/ui/hooks/use-action-form"

function createServiceDraft(index: number): ServiceFeeDraft {
  return {
    id: `blood-service-${index}-${Date.now()}`,
    serviceName: "",
    publishedFee: "",
    unitOrType: "",
    effectiveNote: "",
  }
}

const submitBloodBankAction = createContributeAction(
  facilityContributeSchema,
  "ব্লাড ব্যাংক",
)

export function BloodBankContributeForm() {
  const [formKey, setFormKey] = useState(0)
  const [resetPending, setResetPending] = useState(false)
  const [services, setServices] = useState<ServiceFeeDraft[]>([
    createServiceDraft(1),
  ])
  const { state, submitWithTransition, pending } = useActionForm(
    submitBloodBankAction,
  )

  function handleReset() {
    setServices([createServiceDraft(1)])
    setResetPending(true)
    setFormKey((prev) => prev + 1)
  }

  if (state.success && !resetPending) {
    return (
      <ContributeSuccessCard
        entityName={state.inputs?.name || "ব্লাড ব্যাংক"}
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
        serviceTypeOptions={BLOOD_BANK_SERVICE_TYPE_OPTIONS}
      />

      <ServiceFeeListFields
        title="সেবা, পরীক্ষা ও প্রকাশিত ফি"
        description="রক্তের গ্রুপ পরীক্ষা, ক্রস ম্যাচিং বা পরিসঞ্চালন সংক্রান্ত প্রকাশিত সেবার ফি যোগ করুন; রক্তের বিক্রয়মূল্য নয়।"
        addButtonLabel="+ আরও সেবা / পরীক্ষা যোগ করুন"
        namePlaceholder="রক্তের গ্রুপ পরীক্ষা / ক্রস ম্যাচিং / অন্যান্য"
        feePlaceholder="মূল্য / জানা নেই"
        unitPlaceholder="প্রতি পরীক্ষা / প্রতি ইউনিট"
        items={services}
        onAdd={() =>
          setServices((prev) => [...prev, createServiceDraft(prev.length + 1)])
        }
        onRemove={(id) =>
          setServices((prev) => prev.filter((item) => item.id !== id))
        }
        onChange={(id, field, value) =>
          setServices((prev) =>
            prev.map((item) =>
              item.id === id ? { ...item, [field]: value } : item,
            ),
          )
        }
      />

      <ContributeSourceConsent
        state={state}
        pending={pending}
        submitLabel="পর্যালোচনার জন্য তথ্য দিন"
      />
    </form>
  )
}
