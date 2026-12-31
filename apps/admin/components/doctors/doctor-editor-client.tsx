"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Plus } from "lucide-react"

import { saveDoctor } from "@/actions/doctor.action"
import { DoctorChamberEditorCard } from "@/components/doctors/doctor-chamber-editor-card"
import { DoctorEditorActions } from "@/components/doctors/doctor-editor-actions"
import { DoctorNewChambers } from "@/components/doctors/doctor-new-chambers"
import { AdminCurrentPhoto } from "@/components/shared/admin-photo"
import type { ChamberFacilityOption } from "@/types/admin.type"
import { useAdminForm } from "@/lib/use-admin-form"
import type {
  AdminDoctorDetail,
  AdminSpecialtyItem,
} from "@arogdisha/contracts"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { ImageUploadDropzone } from "@arogdisha/ui/components/common/image-upload-dropzone"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"
import { Button } from "@arogdisha/ui/components/ui/button"

export function DoctorEditorClient({
  initialData,
  specialties,
  facilities,
}: {
  initialData?: AdminDoctorDetail
  facilities: readonly ChamberFacilityOption[]
  specialties: AdminSpecialtyItem[]
}) {
  const { state, pendingValue, formProps } = useAdminForm(
    saveDoctor.bind(null, initialData?.id),
  )
  // Remembers the chamber count, so the blank card closes once it is saved.
  const [addingAfter, setAddingAfter] = useState<number>()
  const adding = initialData && addingAfter === initialData.chambers.length
  const [specialty, setSpecialty] = useState(
    initialData?.specialties[0]?.id ?? "",
  )

  return (
    <div className="space-y-6">
      <form {...formProps} className="space-y-6">
        {initialData && (
          <input type="hidden" name="version" value={initialData.version} />
        )}
        <PageBreadcrumb
          LinkComponent={Link}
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
            <DoctorEditorActions
              doctor={initialData}
              pendingValue={pendingValue}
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
          key={initialData?.version}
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
              placeholder="যেমন: ডা. মো. আব্দুল করিম"
              error={state.errors?.fullName}
            />
            <FormInput
              id="doc-bmdc"
              name="bmdcRegistration"
              label="BMDC নিবন্ধন নম্বর (ঐচ্ছিক)"
              defaultValue={initialData?.bmdcRegistration ?? ""}
              placeholder="যেমন: A-12345"
              error={state.errors?.bmdcRegistration}
            />
            <FormSelect
              id="doc-specialty"
              name="specialtyId"
              label="বিশেষজ্ঞতা (ঐচ্ছিক)"
              placeholder="যেমন: মেডিসিন"
              value={specialty}
              onValueChange={setSpecialty}
              options={[
                { value: "", label: "জানা নেই" },
                ...specialties.map(({ id, name }) => ({
                  value: id,
                  label: name,
                })),
              ]}
              error={state.errors?.specialtyId}
            />
            <FormInput
              id="doc-qualifications"
              name="degrees"
              label="যোগ্যতা ও ডিগ্রি"
              required
              defaultValue={initialData?.degrees ?? ""}
              placeholder="যেমন: এমবিবিএস, এফসিপিএস (মেডিসিন)"
              error={state.errors?.degrees}
            />
            <FormInput
              id="doc-workplace"
              name="workplace"
              label="কর্মস্থল (ঐচ্ছিক)"
              defaultValue={initialData?.workplace ?? ""}
              placeholder="যেমন: জেনারেল হাসপাতাল, ঠাকুরগাঁও"
              error={state.errors?.workplace}
            />
            <FormInput
              id="doc-source-url"
              name="sourceUrl"
              type="url"
              label="তথ্যের উৎসের লিংক (ঐচ্ছিক)"
              placeholder="যেমন: https://dghs.gov.bd"
              error={state.errors?.sourceUrl}
            />
          </div>

          <AdminCurrentPhoto fileId={initialData?.photoFileId} />
          <ImageUploadDropzone
            id="doc-portrait-upload"
            name="portrait"
            label="ডাক্তারের ছবি (ঐচ্ছিক, ডাক্তারের সম্মতি থাকলে)"
          />
        </section>

        {!initialData && (
          <DoctorNewChambers facilities={facilities} errors={state.errors} />
        )}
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
              disabled={adding}
              onClick={() => setAddingAfter(initialData.chambers.length)}
            >
              <Plus className="size-4" aria-hidden="true" />
              <span>আরেকটি চেম্বার যোগ করুন</span>
            </Button>
          </div>

          {initialData.chambers.map((chamber, index) => (
            <DoctorChamberEditorCard
              key={chamber.id}
              chamber={chamber}
              index={index}
              doctorId={initialData.id}
              facilities={facilities}
            />
          ))}
          {adding && (
            <DoctorChamberEditorCard
              index={initialData.chambers.length}
              doctorId={initialData.id}
              facilities={facilities}
              onRemove={() => setAddingAfter(undefined)}
            />
          )}
        </section>
      )}
    </div>
  )
}
