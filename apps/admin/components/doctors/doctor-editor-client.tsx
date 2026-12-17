"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Plus, Trash2 } from "lucide-react"

import {
  type AdminFormState,
  submitDoctorEditorAction,
} from "@/actions/admin.action"
import type {
  AdminChamberDraft,
  AdminDoctorEditorData,
} from "@/types/admin.type"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormTimePicker } from "@arogdisha/ui/components/common/form-time-picker"
import { ImageUploadDropzone } from "@arogdisha/ui/components/common/image-upload-dropzone"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"

type DoctorEditorClientProps = {
  readonly initialData?: AdminDoctorEditorData
}

function createEmptyChamber(index: number): AdminChamberDraft {
  return {
    id: `ch-${Date.now()}-${index}`,
    label: `চেম্বার ${index}`,
    isPrimary: index === 1,
    facilityName: "",
    days: "",
    startTime: "16:00",
    endTime: "20:00",
    feeAndPhone: "",
    sourceAndDate: "",
  }
}

export function DoctorEditorClient({ initialData }: DoctorEditorClientProps) {
  const initialState: AdminFormState = { status: "idle" }
  const [state, formAction] = useActionState(
    submitDoctorEditorAction,
    initialState,
  )
  const [chambers, setChambers] = useState<readonly AdminChamberDraft[]>(
    initialData?.chambers ?? [createEmptyChamber(1)],
  )

  return (
    <form action={formAction} className="space-y-6" noValidate>
      <PageBreadcrumb
        items={[
          { label: "ওভারভিউ", href: "/" },
          { label: "ডাক্তার", href: "/doctors" },
          { label: initialData ? initialData.fullName : "নতুন ডাক্তার" },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-primary sm:text-3xl">
            ডাক্তার ও চেম্বার এডিটর
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            একজন ডাক্তারের প্রোফাইল তৈরি বা সম্পাদনা করুন এবং প্রতিটি চেম্বার ও
            সাপ্তাহিক সময়সূচি আলাদাভাবে পরিচালনা করুন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="default"
            className="gap-1.5 text-primary"
            render={<Link href="/doctors" />}
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>সব ডাক্তার</span>
          </Button>
          <SubmitButton
            name="intent"
            value="draft"
            variant="outline"
            label="খসড়া সংরক্ষণ"
            pendingLabel="সংরক্ষণ হচ্ছে..."
          />
          <SubmitButton
            name="intent"
            value="submit"
            label="যাচাইয়ের জন্য জমা দিন"
            pendingLabel="জমা হচ্ছে..."
          />
        </div>
      </div>

      {state.status !== "idle" && state.message ? (
        <FormAlert
          variant={state.status === "success" ? "success" : "error"}
          message={state.message}
        />
      ) : null}

      <section
        aria-labelledby="prof-profile-heading"
        className="space-y-5 rounded-xl border border-border bg-card p-6"
      >
        <h2
          id="prof-profile-heading"
          className="text-xl font-bold text-primary"
        >
          পেশাগত প্রোফাইল
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormInput
            id="doc-full-name"
            name="fullName"
            label="পূর্ণ নাম"
            required
            defaultValue={initialData?.fullName ?? ""}
            placeholder="ডাক্তারের নাম"
            error={state.errors?.fullName}
          />
          <FormInput
            id="doc-bmdc"
            name="bmdcRegistration"
            label="BMDC নিবন্ধন"
            defaultValue={initialData?.bmdcRegistration ?? ""}
            placeholder="প্রকাশিত নিবন্ধন নম্বর"
            error={state.errors?.bmdcRegistration}
          />
          <FormInput
            id="doc-specialty"
            name="specialty"
            label="বিশেষজ্ঞতা"
            required
            defaultValue={initialData?.specialty ?? ""}
            placeholder="যেমন: মেডিসিন বিশেষজ্ঞ"
            error={state.errors?.specialty}
          />
          <FormInput
            id="doc-qualifications"
            name="qualifications"
            label="যোগ্যতা ও ডিগ্রি"
            required
            defaultValue={initialData?.qualifications ?? ""}
            placeholder="এমবিবিএস, এফসিপিএস..."
            error={state.errors?.qualifications}
          />
          <FormInput
            id="doc-workplace"
            name="workplace"
            label="কর্মস্থল"
            defaultValue={initialData?.workplace ?? ""}
            placeholder="প্রকাশিত কর্মস্থল"
            error={state.errors?.workplace}
          />
          <FormInput
            id="doc-source-url"
            name="sourceUrl"
            label="তথ্যের উৎস"
            defaultValue={initialData?.sourceUrl ?? ""}
            placeholder="পাবলিক উৎস লিঙ্ক"
            error={state.errors?.sourceUrl}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <ImageUploadDropzone
            id="doc-portrait-upload"
            name="portrait"
            label="ডাক্তারের ছবি বা প্রোফাইল লোগো (সম্মতি সাপেক্ষে ঐচ্ছিক)"
            hint="PNG, JPG বা WebP (সর্বোচ্চ ৫ MB)"
          />

          <ImageUploadDropzone
            id="doc-gallery-upload"
            name="doctorGallery"
            label="চেম্বার ও সাইনবোর্ডের ছবি (ঐচ্ছিক, একাধিক)"
            hint="সাইনবোর্ড বা পরামর্শ পরিবেশের একাধিক ছবি (সর্বোচ্চ ৬টি)"
            multiple
            maxFiles={6}
          />
        </div>
      </section>

      <section aria-labelledby="chambers-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="chambers-heading"
              className="text-xl font-bold text-primary"
            >
              চেম্বারসমূহ
            </h2>
            <p className="text-sm text-muted-foreground">
              প্রতিটি চেম্বার স্বাধীনভাবে সংরক্ষিত হয়; সময়সূচিতে ওভারল্যাপ থাকবে না।
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5 text-primary"
            onClick={() =>
              setChambers((prev) => [
                ...prev,
                createEmptyChamber(prev.length + 1),
              ])
            }
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>আরেকটি চেম্বার যোগ করুন</span>
          </Button>
        </div>

        {chambers.map((chamber, index) => (
          <div
            key={chamber.id}
            className="space-y-4 rounded-xl border border-border bg-card p-6"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h3 className="text-lg font-bold text-primary">
                  চেম্বার {index + 1}
                </h3>
                <Badge
                  variant="secondary"
                  className={
                    chamber.isPrimary
                      ? "bg-accent text-primary"
                      : "bg-muted text-muted-foreground"
                  }
                >
                  {chamber.isPrimary ? "প্রাথমিক" : "অতিরিক্ত"}
                </Badge>
              </div>
              {chambers.length > 1 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="চেম্বার সরান"
                  onClick={() =>
                    setChambers((prev) =>
                      prev.filter((item) => item.id !== chamber.id),
                    )
                  }
                >
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormInput
                id={`${chamber.id}-facility`}
                name={`chamber_${index}_facility`}
                label="প্রতিষ্ঠান / চেম্বার"
                defaultValue={chamber.facilityName}
                placeholder="যেমন: সেবা হাসপাতাল এন্ড ডায়াগনস্টিক"
              />
              <FormInput
                id={`${chamber.id}-days`}
                name={`chamber_${index}_days`}
                label="বারসমূহ"
                defaultValue={chamber.days}
                placeholder="যেমন: শনি–বৃহস্পতি"
              />
              <FormTimePicker
                id={`${chamber.id}-start`}
                name={`chamber_${index}_start`}
                label="শুরুর সময়"
                defaultValue={chamber.startTime}
              />
              <FormTimePicker
                id={`${chamber.id}-end`}
                name={`chamber_${index}_end`}
                label="শেষের সময়"
                defaultValue={chamber.endTime}
              />
              <FormInput
                id={`${chamber.id}-fee`}
                name={`chamber_${index}_fee`}
                label="ভিজিট ফি / সিরিয়াল ফোন"
                defaultValue={chamber.feeAndPhone}
                placeholder="প্রকাশিত ফি ও যোগাযোগ"
              />
              <FormInput
                id={`${chamber.id}-source`}
                name={`chamber_${index}_source`}
                label="কার্যকর তারিখ ও উৎস"
                defaultValue={chamber.sourceAndDate}
                placeholder="সময়সূচির উৎস ও তারিখ"
              />
            </div>

            <ImageUploadDropzone
              id={`${chamber.id}-photos`}
              name={`chamber_${index}_photos`}
              label="এই চেম্বারের ছবি (ঐচ্ছিক, একাধিক)"
              hint="চেম্বার বা সাইনবোর্ডের একাধিক ছবি (সর্বোচ্চ ৪টি)"
              multiple
              maxFiles={4}
            />
          </div>
        ))}
      </section>
    </form>
  )
}
