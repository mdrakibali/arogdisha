"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import type {
  AdminAmbulanceItem,
  AdminBloodBankServicesSchema,
  AdminFacilityDetail,
  AdminVerificationHistoryItemSchema,
} from "@arogdisha/contracts"
import type { z } from "zod"
import { saveFacility } from "@/actions/facility.action"
import type { AdminActionState } from "@/lib/admin-action"
import { ADMIN_AREA_FILTER_OPTIONS } from "@/constants/navigation.constant"
import { AdminFacilityDetailFields } from "@/components/shared/admin-facility-detail-fields"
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

type AdminFacilityFormProps = {
  readonly backHref: string
  readonly backLabel: string
  readonly breadcrumbSectionLabel?: string
  readonly title: string
  readonly description: string
  readonly nameLabel: string
  readonly namePlaceholder: string
  readonly codeLabel?: string
  record?: AdminFacilityDetail | AdminAmbulanceItem
  kind: AdminFacilityDetail["facilityType"] | "ambulance"
  bloodBank?: z.output<typeof AdminBloodBankServicesSchema>
  history?: z.output<typeof AdminVerificationHistoryItemSchema>[]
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
  record,
  kind,
  history,
  bloodBank,
}: AdminFacilityFormProps) {
  const initialState: AdminActionState = { status: "idle" }
  const [facilityKind, setFacilityKind] = useState(kind)
  const [status, setStatus] = useState(record?.publicationStatus ?? "DRAFT")
  const [state, formAction] = useActionState(
    saveFacility.bind(null, facilityKind, record?.id),
    initialState,
  )
  const [area, setArea] = useState(record?.upazilaSlug ?? "sadar")

  return (
    <div className="space-y-6">
      <PageBreadcrumb
        items={[
          { label: "ওভারভিউ", href: "/" },
          { label: breadcrumbSectionLabel ?? backLabel, href: backHref },
          { label: record ? "সম্পাদনা" : "নতুন যোগ" },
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
        {record ? (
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
            {record && "version" in record && (
              <input type="hidden" name="version" value={record.version} />
            )}
            {state.status !== "idle" && state.message ? (
              <FormAlert
                variant={state.status === "success" ? "success" : "error"}
                message={state.message}
              />
            ) : null}

            {!record && backHref === "/pharmacies-ambulances" && (
              <FormSelect
                id="facility-kind"
                name="facilityKind"
                label="সেবার ধরন"
                value={facilityKind}
                onValueChange={(value) => {
                  if (value === "pharmacy" || value === "ambulance")
                    setFacilityKind(value)
                }}
                options={[
                  { value: "pharmacy", label: "ফার্মেসি" },
                  { value: "ambulance", label: "অ্যাম্বুলেন্স" },
                ]}
              />
            )}
            <div className="grid gap-5 sm:grid-cols-2">
              <FormInput
                id="facility-name"
                name="name"
                label={nameLabel}
                required
                defaultValue={record?.name ?? ""}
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
              defaultValue={
                (record &&
                  ("location" in record
                    ? record.location?.address
                    : record.address)) ??
                ""
              }
              placeholder="রাস্তার নাম, এলাকা ও ঠাকুরগাঁও"
              error={state.errors?.address}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <FormInput
                id="facility-code"
                name="registryCode"
                label={
                  facilityKind === "ambulance" ? "যানবাহনের ধরন" : codeLabel
                }
                defaultValue={
                  (record &&
                    ("location" in record
                      ? (record.dghsCode ?? record.licenseNo)
                      : record.vehicleType)) ??
                  ""
                }
                placeholder={
                  facilityKind === "ambulance"
                    ? "যেমন: সাধারণ বা আইসিইউ"
                    : "যেমন: 10026956"
                }
                error={state.errors?.registryCode}
              />

              <FormInput
                id="facility-phone"
                name="phone"
                label="প্রকাশিত ফোন নম্বর (ঐচ্ছিক)"
                defaultValue={record?.phonePrimary ?? ""}
                placeholder="যেমন: ০১৭১২-০০০০০০"
                error={state.errors?.phone}
              />
            </div>

            <AdminFacilityDetailFields kind={facilityKind} record={record} />

            {facilityKind === "ambulance" ? null : (
              <FormInput
                id="facility-maps-url"
                name="mapsUrl"
                label="Google Maps লিঙ্ক (ঐচ্ছিক)"
                defaultValue={
                  (record && "location" in record
                    ? record.location?.googleMapsUrl
                    : null) ?? ""
                }
                placeholder="https://www.google.com/maps/..."
                error={state.errors?.mapsUrl}
              />
            )}

            <FormTextarea
              id="facility-source-note"
              name="sourceNote"
              label="তথ্যের উৎস ও যাচাই নোট"
              required
              rows={3}
              defaultValue={""}
              placeholder="DGHS রেজিস্ট্রি বা প্রতিষ্ঠানের প্রকাশিত উৎসের বিবরণ লিখুন"
              error={state.errors?.sourceNote}
            />

            {facilityKind === "ambulance" ? null : (
              <ImageUploadDropzone
                id="facility-image-upload"
                name="facilityImage"
                label="প্রতিষ্ঠানের আসল ছবি (ঐচ্ছিক)"
                hint="ভবন বা সাইনবোর্ডের একটি ছবি (JPG, PNG বা WebP, সর্বোচ্চ ৫ MB)। নতুন ছবি দিলে আগেরটি বদলে যাবে।"
              />
            )}

            <FormSelect
              id="facility-publication"
              name="publicationStatus"
              label="প্রকাশনার অবস্থা"
              value={status}
              onValueChange={(value) => {
                if (
                  value === "DRAFT" ||
                  value === "PUBLISHED" ||
                  value === "ARCHIVED"
                )
                  setStatus(value)
              }}
              options={[
                { value: "DRAFT", label: "খসড়া" },
                { value: "PUBLISHED", label: "প্রকাশিত" },
                ...(record?.publicationStatus === "ARCHIVED"
                  ? [{ value: "ARCHIVED", label: "আর্কাইভ" }]
                  : []),
              ]}
            />
            <div className="pt-1">
              <SubmitButton
                label="সংরক্ষণ ও যাচাই কিউতে পাঠান"
                pendingLabel="সংরক্ষণ হচ্ছে..."
              />
            </div>
          </form>
        </TabsContent>

        {record ? (
          <>
            <TabsContent value="services">
              <AdminFacilityServicesTab
                key={`services-${"version" in record ? record.version : record.id}-${bloodBank?.version}`}
                record={record}
                bloodBank={bloodBank}
              />
            </TabsContent>
            <TabsContent value="history">
              <AdminFacilityHistoryTab entries={history} />
            </TabsContent>
          </>
        ) : null}
      </Tabs>
    </div>
  )
}
