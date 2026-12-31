"use client"

import { useState } from "react"
import Form from "next/form"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { saveTestPrice } from "@/actions/price.action"
import { formatAdminDate } from "@/lib/admin-display"
import { ADMIN_AREA_OPTIONS } from "@/constants/navigation.constant"
import { useAdminForm } from "@/lib/use-admin-form"
import type { getPriceEditor } from "@/services/price.service"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormDatePicker } from "@arogdisha/ui/components/common/form-date-picker"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { Button } from "@arogdisha/ui/components/ui/button"

export function AdminTestPriceForm({
  title,
  description,
  price,
  tests,
  facilities,
  history,
}: Awaited<ReturnType<typeof getPriceEditor>> & {
  title: string
  description: string
}) {
  const { state, pending, formProps } = useAdminForm(
    saveTestPrice.bind(null, price?.id),
  )
  const [area, setArea] = useState(price?.upazila ?? "")
  const [testId, setTestId] = useState<string>(price?.testId ?? "")
  const [facilityId, setFacilityId] = useState<string>(price?.facilityId ?? "")

  return (
    <div className="space-y-6">
      <PageBreadcrumb
        LinkComponent={Link}
        items={[
          { label: "ওভারভিউ", href: "/" },
          { label: "পরীক্ষার মূল্য", href: "/test-prices" },
          { label: price ? "সম্পাদনা" : "নতুন যোগ" },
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

      {!price && (
        <Form
          action="/test-prices/new"
          className="flex flex-wrap items-end gap-2"
        >
          <FormInput
            id="price-facility-search"
            name="facility"
            label="প্রতিষ্ঠান খুঁজুন"
            placeholder="যেমন: আলফা ডায়াগনস্টিক"
          />
          <Button type="submit" variant="outline">
            খুঁজুন
          </Button>
        </Form>
      )}
      <form
        {...formProps}
        className="space-y-5 rounded-xl border border-border bg-card p-6"
      >
        {price && (
          <>
            <input type="hidden" name="version" value={price.version} />
            <input type="hidden" name="testId" value={price.testId} />
            <input type="hidden" name="facilityId" value={price.facilityId} />
          </>
        )}
        {state.status !== "idle" && state.message ? (
          <FormAlert
            variant={state.status === "success" ? "success" : "error"}
            message={state.message}
          />
        ) : null}

        <div className="grid gap-5 sm:grid-cols-2">
          <FormSelect
            id="tp-test"
            name="testId"
            label="মেডিকেল টেস্ট"
            placeholder="যেমন: সম্পূর্ণ রক্ত পরীক্ষা (CBC)"
            required
            value={testId}
            onValueChange={setTestId}
            options={tests.map((test) => ({
              value: test.id,
              label: test.name,
            }))}
            disabled={!!price}
            error={state.errors?.testId}
          />

          <FormSelect
            id="tp-facility"
            name="facilityId"
            label="প্রতিষ্ঠান"
            placeholder="যেমন: আলফা ডায়াগনস্টিক সেন্টার"
            error={state.errors?.facilityId}
            required
            value={facilityId}
            onValueChange={(id) => {
              setFacilityId(id)
              const facility = facilities.find((entry) => entry.id === id)
              if (facility) setArea(facility.upazila)
            }}
            options={
              price
                ? [{ value: price.facilityId, label: price.facilityName }]
                : facilities.map(({ id, name }) => ({ value: id, label: name }))
            }
            disabled={!!price}
          />
        </div>

        <FormSelect
          disabled
          id="tp-area"
          name="area"
          label="এলাকা / উপজেলা"
          placeholder="প্রতিষ্ঠান বাছলে এলাকা দেখা যাবে"
          value={area}
          options={ADMIN_AREA_OPTIONS}
        />

        <div key={price?.version} className="grid gap-5 sm:grid-cols-2">
          <FormInput
            id="tp-price"
            name="priceBdt"
            label="প্রকাশিত মূল্য, টাকা (ঐচ্ছিক)"
            inputMode="decimal"
            hint="জানা না থাকলে খালি রাখুন। ওয়েবসাইটে 'তথ্য পাওয়া যায়নি' দেখাবে।"
            defaultValue={price?.priceBdt ?? ""}
            placeholder="যেমন: ৪৫০"
            error={state.errors?.priceBdt}
          />

          <FormDatePicker
            id="tp-date"
            name="effectiveDate"
            label="কার্যকর তারিখ (ঐচ্ছিক)"
            placeholder="যেমন: ১ ডিসেম্বর ২০২৬"
            error={state.errors?.effectiveDate}
          />
          <div className="sm:col-span-2">
            <FormTextarea
              id="tp-source"
              name="notes"
              label="তথ্যের উৎস"
              required={!price?.sourceId}
              rows={3}
              placeholder="যেমন: প্রতিষ্ঠানের দেয়ালে টাঙানো মূল্য তালিকা"
              hint={
                price?.sourceId
                  ? "উৎস সংরক্ষিত আছে। নতুন উৎস দিলে এখানে লিখুন।"
                  : undefined
              }
              error={state.errors?.notes}
            />
          </div>
        </div>

        <SubmitButton
          pending={pending}
          label="মূল্য সংরক্ষণ করুন"
          pendingLabel="সংরক্ষণ হচ্ছে..."
        />
      </form>
      {price && (
        <section className="space-y-3 rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-bold text-primary">মূল্য পরিবর্তন ইতিহাস</h2>
          {history.length === 0 && (
            <p className="text-sm text-muted-foreground">
              পরিবর্তনের ইতিহাস নেই।
            </p>
          )}
          <ul className="space-y-2">
            {history.map((entry) => (
              <li
                key={entry.id}
                className="rounded-lg border border-border p-3 text-sm"
              >
                {formatAdminDate(entry.recordedAt)} ·{" "}
                {entry.previousPriceBdt ?? "তথ্য পাওয়া যায়নি"} →{" "}
                {entry.newPriceBdt ?? "তথ্য পাওয়া যায়নি"}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
