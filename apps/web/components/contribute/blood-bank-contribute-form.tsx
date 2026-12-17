"use client"

import { useState, type FormEvent } from "react"

import { ContributeSourceConsent } from "@/components/contribute/contribute-source-consent"
import { ContributeSuccessCard } from "@/components/contribute/contribute-success-card"
import {
  FacilityBaseFields,
  type FacilityFormValues,
} from "@/components/contribute/facility-base-fields"
import { ServiceFeeListFields } from "@/components/contribute/service-fee-list-fields"
import { BLOOD_BANK_SERVICE_TYPE_OPTIONS } from "@/mocks/contribute.mock"
import type { ServiceFeeDraft } from "@/types/contribute.type"

const INITIAL_FACILITY: FacilityFormValues = {
  name: "",
  serviceType: "",
  licenseNumber: "",
  upazila: "",
  address: "",
  contactAndHours: "",
  mapsUrl: "",
  photoSource: "",
}

function createServiceDraft(index: number): ServiceFeeDraft {
  return {
    id: `blood-service-${index}-${Date.now()}`,
    serviceName: "",
    publishedFee: "",
    unitOrType: "",
    effectiveNote: "",
  }
}

export function BloodBankContributeForm() {
  const [facility, setFacility] = useState<FacilityFormValues>(INITIAL_FACILITY)
  const [services, setServices] = useState<ServiceFeeDraft[]>([
    createServiceDraft(1),
  ])
  const [sourceText, setSourceText] = useState("")
  const [consentChecked, setConsentChecked] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  function handleReset() {
    setFacility(INITIAL_FACILITY)
    setServices([createServiceDraft(1)])
    setSourceText("")
    setConsentChecked(false)
    setErrorMessage(null)
    setSubmitted(false)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (facility.name.trim().length < 2) {
      setErrorMessage("অনুগ্রহ করে প্রতিষ্ঠানের নাম লিখুন।")
      return
    }
    if (!facility.serviceType) {
      setErrorMessage("অনুগ্রহ করে সেবার ধরন নির্বাচন করুন।")
      return
    }
    if (!facility.upazila) {
      setErrorMessage("অনুগ্রহ করে উপজেলা নির্বাচন করুন।")
      return
    }
    if (sourceText.trim().length < 5) {
      setErrorMessage("অনুগ্রহ করে তথ্যের উৎস / প্রমাণ উল্লেখ করুন।")
      return
    }
    if (!consentChecked) {
      setErrorMessage("জমা দেওয়ার আগে সম্মতি চেকবক্সে টিক দিন।")
      return
    }

    setErrorMessage(null)
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <ContributeSuccessCard
        entityName={facility.name || "ব্লাড ব্যাংক"}
        onSubmitAnother={handleReset}
      />
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <FacilityBaseFields
        values={facility}
        onChange={(field, value) =>
          setFacility((prev) => ({ ...prev, [field]: value }))
        }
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
        sourceText={sourceText}
        onSourceTextChange={setSourceText}
        consentChecked={consentChecked}
        onConsentChange={setConsentChecked}
        errorMessage={errorMessage}
        sourcePlaceholder="সরকারি রেজিস্ট্রি বা প্রতিষ্ঠানের প্রকাশিত নোটিশ"
        submitLabel="পর্যালোচনার জন্য তথ্য দিন"
      />
    </form>
  )
}

