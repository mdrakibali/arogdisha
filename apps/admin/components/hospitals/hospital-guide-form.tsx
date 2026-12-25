"use client"

import { useActionState, useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { saveHospitalSection } from "@/actions/hospital.action"
import type { AdminActionState } from "@/lib/admin-action"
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
  const [guideState, guideAction] = useActionState(
    saveHospitalSection.bind(null, sections?.facilityId, "visitorSteps"),
    { status: "idle" } satisfies AdminActionState,
  )
  return (
    <form
      action={guideAction}
      className="space-y-5 rounded-xl border border-border bg-card p-6"
    >
      <input type="hidden" name="version" value={sections?.version ?? ""} />
      <input type="hidden" name="count" value={steps.length} />
      {guideState.message && (
        <FormAlert
          variant={guideState.status === "error" ? "error" : "success"}
          message={guideState.message}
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
                stepNumber: String(prev.length + 1),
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

      {steps.map((step, index) => (
        <div
          key={step.id}
          className="space-y-4 rounded-lg border border-border p-4"
        >
          <input type="hidden" name={`stepId-${index}`} value={step.id} />
          <div className="grid gap-4 sm:grid-cols-4">
            <FormInput
              id={`step-num-${step.id}`}
              name={`stepNum-${index}`}
              label="ধাপ নম্বর"
              defaultValue={step.stepNumber}
            />
            <div className="flex items-end gap-2 sm:col-span-3">
              <div className="flex-1">
                <FormInput
                  id={`step-title-${step.id}`}
                  name={`stepTitle-${index}`}
                  label="ধাপের শিরোনাম"
                  defaultValue={step.title}
                  placeholder="যেমন: টিকিট সংগ্রহ"
                />
              </div>
              {steps.length > 0 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="ধাপ মুছুন"
                  onClick={() =>
                    setSteps((prev) => prev.filter((s) => s.id !== step.id))
                  }
                >
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              ) : null}
            </div>
          </div>

          <FormTextarea
            id={`step-desc-${step.id}`}
            name={`stepDesc-${index}`}
            label="বিস্তারিত নির্দেশনা"
            defaultValue={step.description}
            placeholder="রোগী বা স্বজনদের করণীয় লিখুন..."
          />

          <ImageUploadDropzone
            id={`step-svg-${step.id}`}
            name={`stepMedia-${index}`}
            label="এই ধাপের নির্দেশনা বা দালাল-সতর্কতা ছবি (JPG, PNG বা WebP)"
          />
        </div>
      ))}
      <SubmitButton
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
