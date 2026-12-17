"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import {
  type AdminFormState,
  submitFacilityEditorAction,
} from "@/actions/admin.action"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormDatePicker } from "@arogdisha/ui/components/common/form-date-picker"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { Button } from "@arogdisha/ui/components/ui/button"

const FACILITY_OPTIONS = [
  { value: "alpha", label: "আলফা ডায়াগনস্টিক সেন্টার" },
  { value: "new-desh", label: "নিউ দেশ ডায়াগনস্টিক সেন্টার" },
  { value: "seven-day", label: "সেভেন ডে ডায়াগনস্টিক সেন্টার" },
] as const

const TEST_OPTIONS = [
  { value: "cbc", label: "CBC (Complete Blood Count)" },
  { value: "rbs", label: "RBS (Random Blood Sugar)" },
  { value: "ecg", label: "ECG" },
  { value: "xray", label: "X-Ray Chest" },
] as const

export default function AdminNewTestPricePage() {
  const initialState: AdminFormState = { status: "idle" }
  const [state, formAction] = useActionState(
    submitFacilityEditorAction,
    initialState,
  )
  const [facility, setFacility] = useState("alpha")
  const [testDef, setTestDef] = useState("cbc")

  return (
    <div className="space-y-6">
      <PageBreadcrumb
        items={[
          { label: "ওভারভিউ", href: "/" },
          { label: "পরীক্ষার মূল্য", href: "/test-prices" },
          { label: "নতুন মূল্য যোগ" },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-primary sm:text-3xl">
            পরীক্ষার মূল্য এডিটর
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            প্রতিষ্ঠানভিত্তিক পরীক্ষার প্রকাশিত মূল্য, কার্যকর তারিখ ও উৎস যোগ করুন।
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
        <h2 className="text-xl font-bold text-primary">মূল্য রেকর্ড</h2>

        {state.status !== "idle" && state.message ? (
          <FormAlert
            variant={state.status === "success" ? "success" : "error"}
            message={state.message}
          />
        ) : null}

        <input type="hidden" name="area" value="sadar" />
        <input type="hidden" name="address" value="ঠাকুরগাঁও সদর" />

        <div className="grid gap-5 sm:grid-cols-2">
          <FormSelect
            id="tp-facility"
            name="name"
            label="প্রতিষ্ঠান"
            required
            value={facility}
            onValueChange={setFacility}
            options={FACILITY_OPTIONS}
          />
          <FormSelect
            id="tp-test"
            name="registryCode"
            label="পরীক্ষার নাম"
            required
            value={testDef}
            onValueChange={setTestDef}
            options={TEST_OPTIONS}
          />
          <FormInput
            id="tp-price"
            name="phone"
            label="প্রকাশিত মূল্য (টাকা)"
            required
            placeholder="যেমন: ৪৫০"
          />
          <FormDatePicker id="tp-date" name="mapsUrl" label="কার্যকর তারিখ" />
        </div>

        <FormInput
          id="tp-source"
          name="sourceNote"
          label="তথ্যের উৎস ও প্রমাণ"
          required
          placeholder="যেমন: প্রতিষ্ঠানের মূল্য তালিকা বা রসিদ (তারিখসহ)"
          error={state.errors?.sourceNote}
        />

        <div className="pt-1">
          <SubmitButton
            label="যাচাইয়ের জন্য সংরক্ষণ করুন"
            pendingLabel="সংরক্ষণ হচ্ছে..."
          />
        </div>
      </form>
    </div>
  )
}
