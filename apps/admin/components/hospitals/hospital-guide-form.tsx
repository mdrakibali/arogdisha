"use client"

import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { saveHospitalSection } from "@/actions/hospital.action"
import { AdminCurrentPhoto } from "@/components/shared/admin-photo"
import { useAdminForm } from "@/lib/use-admin-form"
import type { AdminHospitalSectionsSchema } from "@arogdisha/contracts"
import type { z } from "zod"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { ImageUploadDropzone } from "@arogdisha/ui/components/common/image-upload-dropzone"
import { Button } from "@arogdisha/ui/components/ui/button"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"

import type { HospitalVisitorStepDraft } from "@/types/admin.type"

type Sections = z.output<typeof AdminHospitalSectionsSchema>

const stepDrafts = (sections?: Sections): HospitalVisitorStepDraft[] =>
  sections?.visitorSteps.map((item) => ({
    ...item,
    stepNumber: String(item.stepNumber),
  })) ?? [{ id: "new-step", stepNumber: "1", title: "", description: "" }]

export function HospitalGuideForm({ sections }: { sections?: Sections }) {
  const [steps, setSteps] = useState(() => stepDrafts(sections))
  // Saved rows get new ids, so reload them without losing the save message.
  const [version, setVersion] = useState(sections?.version)
  if (version !== sections?.version) {
    setVersion(sections?.version)
    setSteps(stepDrafts(sections))
  }
  const { state, pending, formProps } = useAdminForm(
    saveHospitalSection.bind(null, sections?.facilityId, "visitorSteps"),
  )
  return (
    <form
      {...formProps}
      className="space-y-5 rounded-xl border border-border bg-card p-6"
    >
      <input type="hidden" name="version" value={sections?.version ?? ""} />
      {state.message && (
        <FormAlert
          variant={state.status === "error" ? "error" : "success"}
          message={state.message}
        />
      )}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-primary">
            রোগী ও স্বজনদের ভিজিটর গাইড এবং দালাল-সতর্কতা
          </h2>
          <p className="text-sm text-muted-foreground">
            হাসপাতালে ঢুকে কোথায় যেতে হবে, ধাপে ধাপে লিখুন। দালাল থেকে সতর্ক থাকার
            কথাও এখানে লিখতে পারেন।
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() =>
            setSteps((prev) => [
              ...prev,
              {
                id: `step-${Date.now()}`,
                stepNumber: String(
                  Math.max(0, ...prev.map((step) => Number(step.stepNumber))) +
                    1,
                ),
                title: "",
                description: "",
              },
            ])
          }
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>ধাপ যোগ</span>
        </Button>
      </div>

      {steps.map((step) => (
        <div
          key={step.id}
          className="space-y-4 rounded-lg border border-border p-4"
        >
          <input type="hidden" name="rowId" value={step.id} />
          <div className="grid gap-4 sm:grid-cols-4">
            <FormInput
              id={`step-num-${step.id}`}
              name={`${step.id}.stepNumber`}
              label="ধাপ নম্বর"
              required
              inputMode="numeric"
              placeholder="যেমন: ১"
              error={state.errors?.[`${step.id}.stepNumber`]}
              defaultValue={step.stepNumber}
            />
            <div className="flex items-start gap-2 sm:col-span-3">
              <div className="flex-1">
                <FormInput
                  id={`step-title-${step.id}`}
                  name={`${step.id}.title`}
                  label="ধাপের শিরোনাম"
                  required
                  error={state.errors?.[`${step.id}.title`]}
                  defaultValue={step.title}
                  placeholder="যেমন: টিকিট সংগ্রহ"
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="mt-7"
                aria-label="ধাপ মুছুন"
                onClick={() =>
                  setSteps((prev) => prev.filter((s) => s.id !== step.id))
                }
              >
                <Trash2 className="size-4 text-destructive" />
              </Button>
            </div>
          </div>

          <FormTextarea
            id={`step-desc-${step.id}`}
            name={`${step.id}.description`}
            label="বিস্তারিত নির্দেশনা"
            required
            error={state.errors?.[`${step.id}.description`]}
            defaultValue={step.description}
            placeholder="যেমন: নিচতলার কাউন্টার থেকে টিকিট নিন। দালালকে টাকা দেবেন না।"
          />

          <AdminCurrentPhoto
            fileId={step.photoFileId}
            removeName={`${step.id}.removePhoto`}
          />
          <ImageUploadDropzone
            id={`step-svg-${step.id}`}
            name={`${step.id}.photo`}
            label="এই ধাপের ছবি (ঐচ্ছিক)"
          />
        </div>
      ))}
      <SubmitButton
        pending={pending}
        disabled={!sections}
        label="সংরক্ষণ করুন"
        pendingLabel="সংরক্ষণ হচ্ছে..."
      />
      {!sections && (
        <p className="text-sm text-muted-foreground">
          আগে হাসপাতালের মূল রেকর্ড সংরক্ষণ করুন।
        </p>
      )}
    </form>
  )
}
