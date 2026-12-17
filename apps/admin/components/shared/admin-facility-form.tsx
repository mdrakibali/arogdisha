"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import {
  type AdminFormState,
  submitFacilityEditorAction,
} from "@/actions/admin.action"
import { ADMIN_AREA_FILTER_OPTIONS } from "@/constants/navigation.constant"
import { AdminFacilityHistoryTab } from "@/components/shared/admin-facility-history-tab"
import { AdminFacilityServicesTab } from "@/components/shared/admin-facility-services-tab"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { ImageUploadDropzone } from "@arogdisha/ui/components/common/image-upload-dropzone"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@arogdisha/ui/components/ui/tabs"

export interface AdminFacilityInitialData {
  readonly name: string
  readonly areaKey: string
  readonly address: string
  readonly registryCode?: string
  readonly phone?: string
  readonly mapsUrl?: string
  readonly sourceNote?: string
}

type AdminFacilityFormProps = {
  readonly backHref: string
  readonly backLabel: string
  readonly breadcrumbSectionLabel?: string
  readonly title: string
  readonly description: string
  readonly nameLabel: string
  readonly namePlaceholder: string
  readonly codeLabel?: string
  readonly initialData?: AdminFacilityInitialData
}

const AREA_OPTIONS = ADMIN_AREA_FILTER_OPTIONS.filter(
  (opt) => opt.value !== "all",
)

export function AdminFacilityForm({
  backHref,
  backLabel,
  breadcrumbSectionLabel,
  title,
  description,
  nameLabel,
  namePlaceholder,
  codeLabel = "DGHS / নিবন্ধন কোড",
  initialData,
}: AdminFacilityFormProps) {
  const initialState: AdminFormState = { status: "idle" }
  const [state, formAction] = useActionState(
    submitFacilityEditorAction,
    initialState,
  )
  const [area, setArea] = useState(initialData?.areaKey ?? "sadar")

  return (
    <div className="space-y-6">
      <PageBreadcrumb
        items={[
          { label: "ওভারভিউ", href: "/" },
          { label: breadcrumbSectionLabel ?? backLabel, href: backHref },
          { label: initialData ? "সম্পাদনা" : "নতুন যোগ" },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-primary sm:text-3xl">
            {title}
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            {description}
          </p>
        </div>

        <Button
          variant="outline"
          size="default"
          className="gap-1.5 text-primary"
          render={<Link href={backHref} />}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>{backLabel}</span>
        </Button>
      </div>

      <Tabs defaultValue="info" className="space-y-4">
        {initialData ? (
          <TabsList className="flex flex-wrap">
            <TabsTrigger value="info">তথ্য ও ছবি</TabsTrigger>
            <TabsTrigger value="services">সেবা ও মূল্য</TabsTrigger>
            <TabsTrigger value="history">যাচাই ইতিহাস</TabsTrigger>
          </TabsList>
        ) : null}

        <TabsContent value="info">
          <form
            action={formAction}
            className="space-y-5 rounded-xl border border-border bg-card p-6"
            noValidate
          >
            {state.status !== "idle" && state.message ? (
              <FormAlert
                variant={state.status === "success" ? "success" : "error"}
                message={state.message}
              />
            ) : null}

            <div className="grid gap-5 sm:grid-cols-2">
              <FormInput
                id="facility-name"
                name="name"
                label={nameLabel}
                required
                defaultValue={initialData?.name ?? ""}
                placeholder={namePlaceholder}
                error={state.errors?.name}
              />

              <FormSelect
                id="facility-area"
                name="area"
                label="এলাকা / উপজেলা"
                required
                value={area}
                onValueChange={setArea}
                options={AREA_OPTIONS}
                error={state.errors?.area}
              />
            </div>

            <FormInput
              id="facility-address"
              name="address"
              label="পূর্ণ ঠিকানা"
              required
              defaultValue={initialData?.address ?? ""}
              placeholder="রাস্তার নাম, এলাকা ও ঠাকুরগাঁও"
              error={state.errors?.address}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <FormInput
                id="facility-code"
                name="registryCode"
                label={codeLabel}
                defaultValue={initialData?.registryCode ?? ""}
                placeholder="যেমন: 10026956"
                error={state.errors?.registryCode}
              />

              <FormInput
                id="facility-phone"
                name="phone"
                label="প্রকাশিত ফোন নম্বর (ঐচ্ছিক)"
                defaultValue={initialData?.phone ?? ""}
                placeholder="যেমন: ০১৭১২-০০০০০০"
                error={state.errors?.phone}
              />
            </div>

            <FormInput
              id="facility-maps-url"
              name="mapsUrl"
              label="Google Maps লিঙ্ক (ঐচ্ছিক)"
              defaultValue={initialData?.mapsUrl ?? ""}
              placeholder="https://www.google.com/maps/..."
              error={state.errors?.mapsUrl}
            />

            <FormTextarea
              id="facility-source-note"
              name="sourceNote"
              label="তথ্যের উৎস ও যাচাই নোট"
              required
              rows={3}
              defaultValue={initialData?.sourceNote ?? ""}
              placeholder="DGHS রেজিস্ট্রি বা প্রতিষ্ঠানের প্রকাশিত উৎসের বিবরণ লিখুন"
              error={state.errors?.sourceNote}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <ImageUploadDropzone
                id="facility-logo-upload"
                name="facilityLogo"
                label="প্রতিষ্ঠানের লোগো (ঐচ্ছিক)"
                hint="প্রতিষ্ঠানের লোগো বা মনোগ্রাম (PNG, JPG বা WebP, সর্বোচ্চ ৫ MB)"
              />

              <ImageUploadDropzone
                id="facility-image-upload"
                name="facilityImage"
                label="প্রতিষ্ঠানের ছবি ও সাইনবোর্ড (ঐচ্ছিক, একাধিক)"
                hint="ভবন, সাইনবোর্ড বা ল্যাবের একাধিক ছবি দিন (সর্বোচ্চ ৬টি)"
                multiple
                maxFiles={6}
              />
            </div>

            <div className="pt-1">
              <SubmitButton
                label="সংরক্ষণ ও যাচাই কিউতে পাঠান"
                pendingLabel="সংরক্ষণ হচ্ছে..."
              />
            </div>
          </form>
        </TabsContent>

        {initialData ? (
          <>
            <TabsContent value="services">
              <AdminFacilityServicesTab />
            </TabsContent>
            <TabsContent value="history">
              <AdminFacilityHistoryTab />
            </TabsContent>
          </>
        ) : null}
      </Tabs>
    </div>
  )
}
