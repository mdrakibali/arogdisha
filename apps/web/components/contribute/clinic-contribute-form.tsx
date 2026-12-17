"use client"

import { useState } from "react"

import { ContributeSourceConsent } from "@/components/contribute/contribute-source-consent"
import { ContributeSuccessCard } from "@/components/contribute/contribute-success-card"
import { FacilityBaseFields } from "@/components/contribute/facility-base-fields"
import { ServiceFeeListFields } from "@/components/contribute/service-fee-list-fields"
import { createContributeAction } from "@/lib/contribute-action"
import { CLINIC_SERVICE_TYPE_OPTIONS } from "@/mocks/contribute.mock"
import type { ServiceFeeDraft } from "@/types/contribute.type"
import { facilityContributeSchema } from "@/validators/contribute.validator"
import { useActionForm } from "@arogdisha/ui/hooks/use-action-form"

function createServiceDraft(index: number): ServiceFeeDraft {
  return {
    id: `clinic-service-${index}-${Date.now()}`,
    serviceName: "",
    publishedFee: "",
    unitOrType: "",
    effectiveNote: "",
  }
}

const submitClinicAction = createContributeAction(
  facilityContributeSchema,
  "ক্লিনিক / ডায়াগনস্টিক",
)

export function ClinicContributeForm() {
  const [formKey, setFormKey] = useState(0)
  const [resetPending, setResetPending] = useState(false)
  const [services, setServices] = useState<ServiceFeeDraft[]>([
    createServiceDraft(1),
  ])
  const { state, submitWithTransition, pending } =
    useActionForm(submitClinicAction)

  function handleReset() {
    setServices([createServiceDraft(1)])
    setResetPending(true)
    setFormKey((prev) => prev + 1)
  }

  if (state.success && !resetPending) {
    return (
      <ContributeSuccessCard
        entityName={state.inputs?.name || "ক্লিনিক / ডায়াগনস্টিক"}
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
        serviceTypeOptions={CLINIC_SERVICE_TYPE_OPTIONS}
      />

      <ServiceFeeListFields
        title="সেবা, পরীক্ষা ও প্রকাশিত ফি"
        description="প্রতিষ্ঠানে কী কী সেবা বা পরীক্ষা করা যায় এবং প্রকাশিত ফি যোগ করুন।"
        addButtonLabel="+ আরও সেবা / পরীক্ষা যোগ করুন"
        namePlaceholder="CBC / আলট্রাসনোগ্রাম / অন্যান্য"
        feePlaceholder="মূল্য / জানা নেই"
        unitPlaceholder="প্রতি পরীক্ষা / প্রতি ভিজিট"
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

      <ContributeSourceConsent state={state} pending={pending} />
    </form>
  )
}
