"use client"

import { useState, type FormEvent } from "react"

import { ContributeSourceConsent } from "@/components/contribute/contribute-source-consent"
import { ContributeSuccessCard } from "@/components/contribute/contribute-success-card"
import {
  FacilityBaseFields,
  type FacilityFormValues,
} from "@/components/contribute/facility-base-fields"
import { Input } from "@arogdisha/ui/components/ui/input"
import { Label } from "@arogdisha/ui/components/ui/label"

const INITIAL_FACILITY: FacilityFormValues = {
  name: "",
  serviceType: "pharmacy",
  licenseNumber: "",
  upazila: "",
  address: "",
  contactAndHours: "",
  mapsUrl: "",
  photoSource: "",
}

export function PharmacyContributeForm() {
  const [facility, setFacility] = useState<FacilityFormValues>(INITIAL_FACILITY)
  const [dgdaLicense, setDgdaLicense] = useState("")
  const [weeklyHours, setWeeklyHours] = useState("")
  const [sourceText, setSourceText] = useState("")
  const [consentChecked, setConsentChecked] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  function handleReset() {
    setFacility(INITIAL_FACILITY)
    setDgdaLicense("")
    setWeeklyHours("")
    setSourceText("")
    setConsentChecked(false)
    setErrorMessage(null)
    setSubmitted(false)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (facility.name.trim().length < 2) {
      setErrorMessage("অনুগ্রহ করে ফার্মেসির নাম লিখুন।")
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
        entityName={facility.name || "ফার্মেসি"}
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
        fixedServiceTypeLabel="ফার্মেসি"
        contactLabel="প্রকাশিত ফোন ও সময়সূচি"
      />

      <div className="space-y-1.5">
        <Label htmlFor="pharmacy-dgda-license">প্রকাশিত ওষুধ বিক্রয় লাইসেন্স</Label>
        <Input
          id="pharmacy-dgda-license"
          value={dgdaLicense}
          onChange={(event) => setDgdaLicense(event.target.value)}
          placeholder="DGDA লাইসেন্সের তথ্য"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="pharmacy-weekly-hours">সাপ্তাহিক খোলার সময়</Label>
        <Input
          id="pharmacy-weekly-hours"
          value={weeklyHours}
          onChange={(event) => setWeeklyHours(event.target.value)}
          placeholder="প্রকাশিত দিন ও সময়"
        />
      </div>

      <ContributeSourceConsent
        sourceText={sourceText}
        onSourceTextChange={setSourceText}
        consentChecked={consentChecked}
        onConsentChange={setConsentChecked}
        errorMessage={errorMessage}
        sourcePlaceholder="সরকারি রেজিস্ট্রি বা প্রতিষ্ঠানের প্রকাশিত নোটিশ"
      />
    </form>
  )
}

