"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Plus } from "lucide-react"

import { saveDoctor } from "@/actions/doctor.action"
import { DoctorChamberEditorCard } from "@/components/doctors/doctor-chamber-editor-card"
import { DoctorNewChambers } from "@/components/doctors/doctor-new-chambers"
import type { AdminActionState } from "@/lib/admin-action"
import type {
  AdminDoctorDetail,
  AdminSpecialtyItem,
} from "@arogdisha/contracts"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { ImageUploadDropzone } from "@arogdisha/ui/components/common/image-upload-dropzone"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { Button } from "@arogdisha/ui/components/ui/button"

export function DoctorEditorClient({
  initialData,
  specialties,
}: {
  initialData?: AdminDoctorDetail
  specialties: AdminSpecialtyItem[]
}) {
  const [state, formAction] = useActionState(
    saveDoctor.bind(null, initialData?.id),
    {
      status: "idle",
    } satisfies AdminActionState,
  )
  const [adding, setAdding] = useState(false)
  const [specialty, setSpecialty] = useState(
    initialData?.specialties[0]?.id ?? "",
  )

  return (
    <div className="space-y-6">
      <form action={formAction} className="space-y-6" noValidate>
        {initialData && (
          <input type="hidden" name="version" value={initialData.version} />
        )}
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
            {initialData && (
              <SubmitButton
                name="intent"
                value="publish"
                label="প্রকাশ করুন"
                pendingLabel="প্রকাশ হচ্ছে..."
              />
            )}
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
            <FormSelect
              id="doc-specialty"
              name="specialty"
              label="বিশেষজ্ঞতা"
              required
              value={specialty}
              onValueChange={setSpecialty}
              options={specialties.map(({ id, name }) => ({
                value: id,
                label: name,
              }))}
              error={state.errors?.specialty}
            />
            <FormInput
              id="doc-qualifications"
              name="qualifications"
              label="যোগ্যতা ও ডিগ্রি"
              required
              defaultValue={initialData?.degrees ?? ""}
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
              defaultValue={""}
              placeholder="পাবলিক উৎস লিঙ্ক"
              error={state.errors?.sourceUrl}
            />
          </div>

          <ImageUploadDropzone
            id="doc-portrait-upload"
            name="portrait"
            label="ডাক্তারের ছবি বা প্রোফাইল লোগো (সম্মতি সাপেক্ষে ঐচ্ছিক)"
            hint="PNG, JPG বা WebP (সর্বোচ্চ ৫ MB)"
          />
        </section>

        {!initialData && <DoctorNewChambers />}
      </form>
      {initialData && (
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
              disabled={!initialData || adding}
              onClick={() => setAdding(true)}
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>আরেকটি চেম্বার যোগ করুন</span>
            </Button>
          </div>

          {initialData?.chambers.map((chamber, index) => (
            <DoctorChamberEditorCard
              key={`${chamber.id}-${chamber.version}`}
              chamber={chamber}
              index={index}
              doctorId={initialData.id}
            />
          ))}
          {initialData && adding && (
            <DoctorChamberEditorCard
              index={initialData.chambers.length}
              doctorId={initialData.id}
              onRemove={() => setAdding(false)}
            />
          )}
        </section>
      )}
    </div>
  )
}
