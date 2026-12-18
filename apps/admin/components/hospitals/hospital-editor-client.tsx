"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Plus, Trash2 } from "lucide-react"

import {
  AdminFacilityForm,
  type AdminFacilityInitialData,
} from "@/components/shared/admin-facility-form"
import type {
  HospitalDepartmentDraft,
  HospitalVisitorStepDraft,
} from "@/types/admin.type"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { ImageUploadDropzone } from "@arogdisha/ui/components/common/image-upload-dropzone"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@arogdisha/ui/components/ui/tabs"

export function HospitalEditorClient({
  title,
  description,
  initialData,
}: {
  readonly title: string
  readonly description: string
  readonly initialData?: AdminFacilityInitialData
}) {
  const [departments, setDepartments] = useState<HospitalDepartmentDraft[]>([
    {
      id: "dept-1",
      name: "মেডিসিন বহির্বিভাগ",
      floorOrBuilding: "নিচতলা, কক্ষ ১০৪",
      opdHours: "সকাল ৮:০০ – দুপুর ২:৩০",
    },
  ])
  const [steps, setSteps] = useState<HospitalVisitorStepDraft[]>([
    {
      id: "step-1",
      stepNumber: "১",
      title: "টিকিট কাউন্টার থেকে ওপিডি টিকিট সংগ্রহ",
      description:
        "মূল ফটকের বাম পাশের কাউন্টার থেকে নির্ধারিত ফি দিয়ে টিকিট নিন।",
    },
  ])

  return (
    <div className="space-y-6">
      <Tabs defaultValue="profile" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <TabsList className="flex flex-wrap">
            <TabsTrigger value="profile">মূল তথ্য ও ছবি</TabsTrigger>
            <TabsTrigger value="departments">বিভাগ ও সময়সূচি</TabsTrigger>
            <TabsTrigger value="guide">ভিজিটর গাইড ও দালাল সতর্কতা</TabsTrigger>
          </TabsList>

          <Button
            variant="outline"
            size="default"
            className="gap-1.5 text-primary"
            render={<Link href="/hospitals" />}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>সব হাসপাতাল</span>
          </Button>
        </div>

        <TabsContent value="profile">
          <AdminFacilityForm
            backHref="/hospitals"
            backLabel="হাসপাতাল ও গাইড"
            title={title}
            description={description}
            nameLabel="হাসপাতালের নাম"
            namePlaceholder="যেমন: ২৫০ শয্যা বিশিষ্ট জেনারেল হাসপাতাল, ঠাকুরগাঁও"
            initialData={initialData}
          />
        </TabsContent>

        <TabsContent value="departments" className="space-y-4">
          <div className="space-y-5 rounded-xl border border-border bg-card p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-primary">
                  বিভাগ ও বহির্বিভাগ সময়সূচি
                </h2>
                <p className="text-sm text-muted-foreground">
                  প্রতিটি বিভাগের ভবন/তলা, ওপিডি সময়সূচি ও চার্ট SVG/ছবি যুক্ত করুন।
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="gap-1.5"
                onClick={() =>
                  setDepartments((prev) => [
                    ...prev,
                    {
                      id: `dept-${Date.now()}`,
                      name: "",
                      floorOrBuilding: "",
                      opdHours: "",
                    },
                  ])
                }
              >
                <Plus className="size-4" aria-hidden="true" />
                <span>বিভাগ যোগ</span>
              </Button>
            </div>

            {departments.map((dept, index) => (
              <div
                key={dept.id}
                className="grid gap-4 rounded-lg border border-border p-4 sm:grid-cols-3"
              >
                <FormInput
                  id={`dept-name-${dept.id}`}
                  name={`deptName-${index}`}
                  label="বিভাগের নাম"
                  defaultValue={dept.name}
                  placeholder="যেমন: জরুরি বিভাগ"
                />
                <FormInput
                  id={`dept-floor-${dept.id}`}
                  name={`deptFloor-${index}`}
                  label="ভবন / তলা"
                  defaultValue={dept.floorOrBuilding}
                  placeholder="যেমন: নিচতলা"
                />
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <FormInput
                      id={`dept-hours-${dept.id}`}
                      name={`deptHours-${index}`}
                      label="বহির্বিভাগ সময়"
                      defaultValue={dept.opdHours}
                      placeholder="সকাল ৮:০০ – দুপুর ২:৩০"
                    />
                  </div>
                  {departments.length > 1 ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="বিভাগ মুছুন"
                      onClick={() =>
                        setDepartments((prev) =>
                          prev.filter((d) => d.id !== dept.id),
                        )
                      }
                    >
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  ) : null}
                </div>
              </div>
            ))}

            <ImageUploadDropzone
              id="hosp-schedule-svg"
              name="scheduleMedia"
              label="হাসপাতালের সময়সূচি চার্ট (SVG বা ছবি)"
              allowSvg
            />
          </div>
        </TabsContent>

        <TabsContent value="guide" className="space-y-4">
          <div className="space-y-5 rounded-xl border border-border bg-card p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-primary">
                  রোগী ও স্বজনদের ভিজিটর গাইড এবং দালাল-সতর্কতা
                </h2>
                <p className="text-sm text-muted-foreground">
                  প্রতিটি ধাপের নির্দেশনা এবং SVG/চিত্রসহ দালাল-সতর্কতা কার্ড যুক্ত
                  করুন।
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
                    {steps.length > 1 ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="ধাপ মুছুন"
                        onClick={() =>
                          setSteps((prev) =>
                            prev.filter((s) => s.id !== step.id),
                          )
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
                  label="এই ধাপের নির্দেশনা বা দালাল-সতর্কতা চিত্র (SVG বা ছবি)"
                  allowSvg
                />
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
