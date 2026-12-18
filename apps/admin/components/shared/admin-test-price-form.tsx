"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import {
  type AdminFormState,
  submitFacilityEditorAction,
} from "@/actions/admin.action"
import {
  ADMIN_AREA_FILTER_OPTIONS,
  ADMIN_FACILITY_SELECT_OPTIONS,
  ADMIN_MEDICAL_TEST_OPTIONS,
} from "@/constants/navigation.constant"
import type { AdminTestPriceFormProps } from "@/types/admin.type"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { Button } from "@arogdisha/ui/components/ui/button"

const AREA_OPTIONS = ADMIN_AREA_FILTER_OPTIONS.filter(
  (opt) => opt.value !== "all",
)

export function AdminTestPriceForm({
  title,
  description,
  initialData,
}: AdminTestPriceFormProps) {
  const initialState: AdminFormState = { status: "idle" }
  const [state, formAction] = useActionState(
    submitFacilityEditorAction,
    initialState,
  )
  const [area, setArea] = useState(initialData?.areaKey ?? "sadar")
  const [testSlug, setTestSlug] = useState<string>(
    ADMIN_MEDICAL_TEST_OPTIONS[0].value,
  )
  const [facilityId, setFacilityId] = useState<string>(
    ADMIN_FACILITY_SELECT_OPTIONS[0].value,
  )

  return (
    <div className="space-y-6">
      <PageBreadcrumb
        items={[
          { label: "ওভারভিউ", href: "/" },
          { label: "পরীক্ষার মূল্য", href: "/test-prices" },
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
          render={<Link href="/test-prices" />}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>সব পরীক্ষার মূল্য</span>
        </Button>
      </div>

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
          <FormSelect
            id="tp-test"
            name="name"
            label="মেডিকেল টেস্ট"
            required
            value={testSlug}
            onValueChange={setTestSlug}
            options={ADMIN_MEDICAL_TEST_OPTIONS}
            error={state.errors?.name}
          />

          <FormSelect
            id="tp-facility"
            name="facilityId"
            label="প্রতিষ্ঠান"
            required
            value={facilityId}
            onValueChange={setFacilityId}
            options={ADMIN_FACILITY_SELECT_OPTIONS}
          />
        </div>

        <FormSelect
          id="tp-area"
          name="area"
          label="এলাকা / উপজেলা"
          required
          value={area}
          onValueChange={setArea}
          options={AREA_OPTIONS}
          error={state.errors?.area}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <FormInput
            id="tp-address"
            name="address"
            label="প্রকাশিত মূল্য (টাকা — না থাকলে 'তথ্য পাওয়া যায়নি')"
            required
            defaultValue={initialData?.priceBdt ?? ""}
            placeholder="যেমন: ৪৫০"
            error={state.errors?.address}
          />

          <FormInput
            id="tp-date"
            name="registryCode"
            label="কার্যকর তারিখ (ঐচ্ছিক)"
            defaultValue={initialData?.effectiveDate ?? ""}
            placeholder="যেমন: ২০২৬-১২-০১"
          />
        </div>

        <FormTextarea
          id="tp-source"
          name="sourceNote"
          label="তথ্যের উৎস ও যাচাই নোট"
          required
          rows={3}
          defaultValue={initialData?.sourceNote ?? ""}
          placeholder="প্রতিষ্ঠানের মূল্য তালিকা বা রসিদের বিবরণ লিখুন"
          error={state.errors?.sourceNote}
        />

        <SubmitButton
          label="মূল্য সংরক্ষণ ও যাচাই কিউতে পাঠান"
          pendingLabel="সংরক্ষণ হচ্ছে..."
        />
      </form>
    </div>
  )
}
