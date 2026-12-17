"use client"

import { useState } from "react"

import { ContributeSourceConsent } from "@/components/contribute/contribute-source-consent"
import { ContributeSuccessCard } from "@/components/contribute/contribute-success-card"
import { ImageUploadDropzone } from "@/components/shared/image-upload-dropzone"
import { createContributeAction } from "@/lib/contribute-action"
import { toggleFilterValue } from "@/lib/filter-utils"
import {
  CHAMBER_FACILITY_OPTIONS,
  DOCTOR_SPECIALTY_OPTIONS,
  WEEKDAY_OPTIONS,
} from "@/mocks/contribute.mock"
import type { DoctorChamberDraft } from "@/types/contribute.type"
import { doctorContributeSchema } from "@/validators/contribute.validator"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { useActionForm } from "@arogdisha/ui/hooks/use-action-form"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Checkbox } from "@arogdisha/ui/components/ui/checkbox"
import { Label } from "@arogdisha/ui/components/ui/label"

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

const submitDoctorAction = createContributeAction(
  doctorContributeSchema,
  "ডাক্তার",
)

export function DoctorContributeForm() {
  const [formKey, setFormKey] = useState(0)
  const [resetPending, setResetPending] = useState(false)
  const [chambers, setChambers] = useState<DoctorChamberDraft[]>([
    createChamberDraft(1),
  ])
  const { state, submitWithTransition, pending } =
    useActionForm(submitDoctorAction)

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
      onSubmit={(event) => {
        event.preventDefault()
        setResetPending(false)
        submitWithTransition(new FormData(event.currentTarget))
      }}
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
        label="ডাক্তারের ছবি (ঐচ্ছিক)"
        hint="প্রকাশের অনুমতিসহ ছবি (PNG, JPG বা WebP, সর্বোচ্চ ৫ MB)"
      />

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

            <FormSelect
              id={`${chamber.id}-facility`}
              name={`chambers[${index}].facilityId`}
              label="প্রতিষ্ঠান"
              placeholder="বিদ্যমান প্রতিষ্ঠান নির্বাচন করুন"
              options={CHAMBER_FACILITY_OPTIONS}
              value={chamber.facilityId}
              onValueChange={(value) =>
                updateChamber(chamber.id, { facilityId: value })
              }
            />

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
              <FormInput
                id={`${chamber.id}-start`}
                name={`chambers[${index}].startTime`}
                label="শুরুর সময়"
                value={chamber.startTime}
                onChange={(event) =>
                  updateChamber(chamber.id, { startTime: event.target.value })
                }
                placeholder="সময় নির্বাচন"
              />

              <FormInput
                id={`${chamber.id}-end`}
                name={`chambers[${index}].endTime`}
                label="শেষ সময়"
                value={chamber.endTime}
                onChange={(event) =>
                  updateChamber(chamber.id, { endTime: event.target.value })
                }
                placeholder="সময় নির্বাচন"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <FormInput
                id={`${chamber.id}-phone`}
                name={`chambers[${index}].serialPhone`}
                label="সিরিয়াল ফোন"
                value={chamber.serialPhone}
                onChange={(event) =>
                  updateChamber(chamber.id, {
                    serialPhone: event.target.value,
                  })
                }
                placeholder="প্রকাশিত ফোন নম্বর"
              />

              <FormInput
                id={`${chamber.id}-fee`}
                name={`chambers[${index}].visitFee`}
                label="ভিজিট ফি (৳)"
                value={chamber.visitFee}
                onChange={(event) =>
                  updateChamber(chamber.id, { visitFee: event.target.value })
                }
                placeholder="প্রকাশিত ফি / জানা নেই"
              />
            </div>

            <FormInput
              id={`${chamber.id}-effective`}
              name={`chambers[${index}].effectiveNote`}
              label="কার্যকর তারিখ ও তথ্যের উৎস"
              value={chamber.effectiveNote}
              onChange={(event) =>
                updateChamber(chamber.id, {
                  effectiveNote: event.target.value,
                })
              }
              placeholder="নোটিশ বা অফিশিয়াল লিংক"
            />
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

      <ContributeSourceConsent state={state} pending={pending} />
    </form>
  )
}
