"use client"

import { useActionState, useState } from "react"
import Form from "next/form"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { saveTestPrice } from "@/actions/price.action"
import type { AdminActionState } from "@/lib/admin-action"
import { formatAdminDate } from "@/lib/admin-display"
import { ADMIN_AREA_FILTER_OPTIONS } from "@/constants/navigation.constant"
import type { getPriceEditor } from "@/services/price.service"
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
  price,
  tests,
  facilities,
  history,
}: Awaited<ReturnType<typeof getPriceEditor>> & {
  title: string
  description: string
}) {
  const initialState: AdminActionState = { status: "idle" }
  const [state, formAction] = useActionState(
    saveTestPrice.bind(null, price?.id),
    initialState,
  )
  const [area, setArea] = useState(price?.upazila ?? "sadar")
  const [testSlug, setTestSlug] = useState<string>(price?.testId ?? "")
  const [facilityId, setFacilityId] = useState<string>(price?.facilityId ?? "")

  return (
    <div className="space-y-6">
      <PageBreadcrumb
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
          />
          <Button type="submit" variant="outline">
            খুঁজুন
          </Button>
        </Form>
      )}
      <form
        action={formAction}
        className="space-y-5 rounded-xl border border-border bg-card p-6"
        noValidate
      >
        {price && (
          <>
            <input type="hidden" name="version" value={price.version} />
            <input type="hidden" name="name" value={price.testId} />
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
            name="name"
            label="মেডিকেল টেস্ট"
            required
            value={testSlug}
            onValueChange={setTestSlug}
            options={tests.map((test) => ({
              value: test.id,
              label: test.name,
            }))}
            disabled={!!price}
            error={state.errors?.name}
          />

          <FormSelect
            id="tp-facility"
            name="facilityId"
            label="প্রতিষ্ঠান"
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
            defaultValue={price?.priceBdt ?? ""}
            placeholder="যেমন: ৪৫০"
            error={state.errors?.address}
          />

          <FormInput
            id="tp-date"
            name="registryCode"
            label="কার্যকর তারিখ (ঐচ্ছিক)"
            defaultValue={""}
            placeholder="যেমন: ২০২৬-১২-০১"
          />
        </div>

        <FormTextarea
          id="tp-source"
          name="sourceNote"
          label="তথ্যের উৎস ও যাচাই নোট"
          required={!price?.sourceId}
          rows={3}
          defaultValue={""}
          placeholder="প্রতিষ্ঠানের মূল্য তালিকা বা রসিদের বিবরণ লিখুন"
          error={state.errors?.sourceNote}
        />

        <SubmitButton
          label="মূল্য সংরক্ষণ ও যাচাই কিউতে পাঠান"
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
