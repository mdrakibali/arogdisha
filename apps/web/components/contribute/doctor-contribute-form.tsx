"use client"

import { useState, type FormEvent } from "react"

import { ContributeSourceConsent } from "@/components/contribute/contribute-source-consent"
import { ContributeSuccessCard } from "@/components/contribute/contribute-success-card"
import { toggleFilterValue } from "@/lib/filter-utils"
import {
  CHAMBER_FACILITY_OPTIONS,
  DOCTOR_SPECIALTY_OPTIONS,
  WEEKDAY_OPTIONS,
} from "@/mocks/contribute.mock"
import type { DoctorChamberDraft } from "@/types/contribute.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Checkbox } from "@arogdisha/ui/components/ui/checkbox"
import { Input } from "@arogdisha/ui/components/ui/input"
import { Label } from "@arogdisha/ui/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@arogdisha/ui/components/ui/select"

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
  const [doctorName, setDoctorName] = useState("")
  const [bmdcNumber, setBmdcNumber] = useState("")
  const [specialty, setSpecialty] = useState("")
  const [degrees, setDegrees] = useState("")
  const [designation, setDesignation] = useState("")
  const [photoSource, setPhotoSource] = useState("")
  const [chambers, setChambers] = useState<DoctorChamberDraft[]>([
    createChamberDraft(1),
  ])
  const [sourceText, setSourceText] = useState("")
  const [consentChecked, setConsentChecked] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  function updateChamber(
    id: string,
    patch: Partial<Omit<DoctorChamberDraft, "id">>,
  ) {
    setChambers((prev) =>
      prev.map((chamber) =>
        chamber.id === id ? { ...chamber, ...patch } : chamber,
      ),
    )
  }

  function handleReset() {
    setDoctorName("")
    setBmdcNumber("")
    setSpecialty("")
    setDegrees("")
    setDesignation("")
    setPhotoSource("")
    setChambers([createChamberDraft(1)])
    setSourceText("")
    setConsentChecked(false)
    setErrorMessage(null)
    setSubmitted(false)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (doctorName.trim().length < 2) {
      setErrorMessage("অনুগ্রহ করে ডাক্তারের পূর্ণ নাম লিখুন।")
      return
    }
    if (!specialty) {
      setErrorMessage("অনুগ্রহ করে বিশেষজ্ঞ বিভাগ নির্বাচন করুন।")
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
        entityName={doctorName || "ডাক্তার"}
        onSubmitAnother={handleReset}
      />
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="doctor-full-name">ডাক্তারের পূর্ণ নাম *</Label>
        <Input
          id="doctor-full-name"
          value={doctorName}
          onChange={(event) => setDoctorName(event.target.value)}
          placeholder="নাম লিখুন"
          required
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="doctor-bmdc">BMDC নিবন্ধন নম্বর</Label>
        <Input
          id="doctor-bmdc"
          value={bmdcNumber}
          onChange={(event) => setBmdcNumber(event.target.value)}
          placeholder="প্রকাশিত নম্বর"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="doctor-specialty">বিশেষজ্ঞ বিভাগ *</Label>
        <Select
          value={specialty}
          onValueChange={(value) => setSpecialty(value ?? "")}
        >
          <SelectTrigger id="doctor-specialty" className="w-full">
            <SelectValue placeholder="বিশেষজ্ঞ বিভাগ নির্বাচন করুন">
              {DOCTOR_SPECIALTY_OPTIONS.find((opt) => opt.value === specialty)
                ?.label ?? "বিশেষজ্ঞ বিভাগ নির্বাচন করুন"}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {DOCTOR_SPECIALTY_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="doctor-degrees">শিক্ষাগত যোগ্যতা ও ডিগ্রি</Label>
        <Input
          id="doctor-degrees"
          value={degrees}
          onChange={(event) => setDegrees(event.target.value)}
          placeholder="প্রকাশিত ডিগ্রি ও যোগ্যতা লিখুন"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="doctor-designation">কর্মস্থল</Label>
        <Input
          id="doctor-designation"
          value={designation}
          onChange={(event) => setDesignation(event.target.value)}
          placeholder="প্রকাশিত কর্মস্থল"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="doctor-photo">ডাক্তারের ছবি</Label>
        <Input
          id="doctor-photo"
          value={photoSource}
          onChange={(event) => setPhotoSource(event.target.value)}
          placeholder="প্রকাশের অনুমতিসহ ছবি (ঐচ্ছিক)"
        />
      </div>

      <div className="space-y-4 rounded-xl border border-border bg-muted/60 p-4 sm:p-5">
        {chambers.map((chamber, index) => (
          <div
            key={chamber.id}
            className="space-y-3.5 rounded-lg border border-border bg-background p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-primary sm:text-xl">
                চেম্বার {index + 1}
              </h2>
              {chambers.length > 1 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setChambers((prev) =>
                      prev.filter((item) => item.id !== chamber.id),
                    )
                  }
                  className="text-destructive hover:text-destructive"
                >
                  মুছুন
                </Button>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`${chamber.id}-facility`}>প্রতিষ্ঠান</Label>
              <Select
                value={chamber.facilityId}
                onValueChange={(value) =>
                  updateChamber(chamber.id, { facilityId: value ?? "" })
                }
              >
                <SelectTrigger id={`${chamber.id}-facility`} className="w-full">
                  <SelectValue placeholder="বিদ্যমান প্রতিষ্ঠান নির্বাচন করুন">
                    {CHAMBER_FACILITY_OPTIONS.find(
                      (opt) => opt.value === chamber.facilityId,
                    )?.label ?? "বিদ্যমান প্রতিষ্ঠান নির্বাচন করুন"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {CHAMBER_FACILITY_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>সাপ্তাহিক দিন</Label>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-7">
                {WEEKDAY_OPTIONS.map((day) => (
                  <label
                    key={day.value}
                    className="flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1.5 text-sm font-medium text-foreground"
                  >
                    <Checkbox
                      checked={chamber.weekdays.includes(day.value)}
                      onCheckedChange={() =>
                        updateChamber(chamber.id, {
                          weekdays: toggleFilterValue(
                            chamber.weekdays,
                            day.value,
                          ),
                        })
                      }
                    />
                    <span>{day.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor={`${chamber.id}-start`}>শুরুর সময়</Label>
                <Input
                  id={`${chamber.id}-start`}
                  value={chamber.startTime}
                  onChange={(event) =>
                    updateChamber(chamber.id, { startTime: event.target.value })
                  }
                  placeholder="সময় নির্বাচন"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={`${chamber.id}-end`}>শেষ সময়</Label>
                <Input
                  id={`${chamber.id}-end`}
                  value={chamber.endTime}
                  onChange={(event) =>
                    updateChamber(chamber.id, { endTime: event.target.value })
                  }
                  placeholder="সময় নির্বাচন"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor={`${chamber.id}-phone`}>সিরিয়াল ফোন</Label>
                <Input
                  id={`${chamber.id}-phone`}
                  value={chamber.serialPhone}
                  onChange={(event) =>
                    updateChamber(chamber.id, {
                      serialPhone: event.target.value,
                    })
                  }
                  placeholder="প্রকাশিত ফোন নম্বর"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={`${chamber.id}-fee`}>ভিজিট ফি (৳)</Label>
                <Input
                  id={`${chamber.id}-fee`}
                  value={chamber.visitFee}
                  onChange={(event) =>
                    updateChamber(chamber.id, { visitFee: event.target.value })
                  }
                  placeholder="প্রকাশিত ফি / জানা নেই"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`${chamber.id}-effective`}>
                কার্যকর তারিখ ও তথ্যের উৎস
              </Label>
              <Input
                id={`${chamber.id}-effective`}
                value={chamber.effectiveNote}
                onChange={(event) =>
                  updateChamber(chamber.id, {
                    effectiveNote: event.target.value,
                  })
                }
                placeholder="নোটিশ বা অফিশিয়াল লিংক"
              />
            </div>
          </div>
        ))}

        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() =>
            setChambers((prev) => [
              ...prev,
              createChamberDraft(prev.length + 1),
            ])
          }
          className="w-full text-base font-semibold text-primary"
        >
          + আরও চেম্বার যোগ করুন
        </Button>
      </div>

      <ContributeSourceConsent
        sourceText={sourceText}
        onSourceTextChange={setSourceText}
        consentChecked={consentChecked}
        onConsentChange={setConsentChecked}
        errorMessage={errorMessage}
      />
    </form>
  )
}

