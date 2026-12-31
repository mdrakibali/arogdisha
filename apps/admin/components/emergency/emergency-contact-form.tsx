"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import type { AdminEmergencyContactItemSchema } from "@arogdisha/contracts"
import type { z } from "zod"

import { saveEmergencyContact } from "@/actions/emergency.action"
import {
  ADMIN_AREA_FILTER_OPTIONS,
  EMERGENCY_CATEGORY_OPTIONS,
} from "@/constants/navigation.constant"
import { useAdminForm } from "@/lib/use-admin-form"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormCheckbox } from "@arogdisha/ui/components/common/form-checkbox"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { Button } from "@arogdisha/ui/components/ui/button"

type EmergencyContactFormProps = {
  readonly contact?: z.output<typeof AdminEmergencyContactItemSchema>
}

export function EmergencyContactForm({ contact }: EmergencyContactFormProps) {
  const { state, pending, pendingValue, formProps } = useAdminForm(
    saveEmergencyContact.bind(null, contact?.id, contact?.version),
  )
  const [category, setCategory] = useState(
    contact?.category ?? "national_helpline",
  )
  const [area, setArea] = useState("all")
  const [confirming, setConfirming] = useState(false)
  const known = EMERGENCY_CATEGORY_OPTIONS.some(
    ({ value }) => value === category,
  )

  return (
    <div className="space-y-6">
      <PageBreadcrumb
        LinkComponent={Link}
        items={[
          { label: "ওভারভিউ", href: "/" },
          { label: "জরুরি নম্বর", href: "/emergency" },
          { label: contact ? "সম্পাদনা" : "নতুন নম্বর" },
        ]}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          {contact ? contact.title : "নতুন জরুরি নম্বর"}
        </h1>
        <Button
          variant="outline"
          className="gap-1.5 text-primary"
          render={<Link href="/emergency" />}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>সব জরুরি নম্বর</span>
        </Button>
      </div>

      <form
        {...formProps}
        className="space-y-5 rounded-xl border border-border bg-card p-6"
      >
        {state.message ? (
          <FormAlert
            variant={state.status === "error" ? "error" : "success"}
            message={state.message}
          />
        ) : null}
        <div className="grid gap-5 sm:grid-cols-2">
          <FormInput
            id="emergency-title"
            name="title"
            label="নাম"
            required
            defaultValue={contact?.title ?? ""}
            placeholder="যেমন: ঠাকুরগাঁও সদর থানা"
            error={state.errors?.title}
          />
          <FormInput
            id="emergency-phone"
            name="phone"
            type="tel"
            label="ফোন নম্বর"
            required
            defaultValue={contact?.phone ?? ""}
            placeholder="যেমন: ০১৭১২-৩৪৫৬৭৮"
            hint="প্রকাশের আগে নম্বরে একবার ফোন করে দেখুন।"
            error={state.errors?.phone}
          />
          <FormSelect
            id="emergency-category"
            name="category"
            label="সেবার ধরন"
            required
            value={category}
            onValueChange={setCategory}
            placeholder="যেমন: ফায়ার সার্ভিস"
            error={state.errors?.category}
            options={
              known
                ? EMERGENCY_CATEGORY_OPTIONS
                : [
                    ...EMERGENCY_CATEGORY_OPTIONS,
                    { value: category, label: category },
                  ]
            }
          />
          {contact ? null : (
            <FormSelect
              id="emergency-area"
              name="upazilaSlug"
              label="এলাকা"
              placeholder="যেমন: ঠাকুরগাঁও সদর"
              error={state.errors?.upazilaSlug}
              value={area}
              onValueChange={setArea}
              options={ADMIN_AREA_FILTER_OPTIONS.map((option) =>
                option.value === "all"
                  ? { ...option, label: "সারা দেশ বা পুরো জেলা" }
                  : option,
              )}
            />
          )}
        </div>
        <FormCheckbox
          id="emergency-247"
          name="is247"
          label="২৪ ঘণ্টা খোলা"
          defaultChecked={contact?.is247 ?? true}
        />
        <FormInput
          key={contact?.version}
          id="emergency-source"
          name="notes"
          label="তথ্যের উৎস (ঐচ্ছিক)"
          error={state.errors?.notes}
          placeholder="যেমন: জেলা পুলিশের ওয়েবসাইট, ২৫ ডিসেম্বর ২০২৬"
          hint={
            contact?.sourceId
              ? "উৎস সংরক্ষিত আছে। নতুন উৎস দিলে এখানে লিখুন।"
              : undefined
          }
        />
        <div className="flex flex-wrap items-center gap-3">
          <SubmitButton
            pending={pendingValue === ""}
            disabled={pending}
            label="সংরক্ষণ করুন"
            pendingLabel="সংরক্ষণ হচ্ছে..."
          />
          {contact && !confirming ? (
            <Button
              type="button"
              variant="outline"
              className="text-destructive"
              onClick={() => setConfirming(true)}
            >
              তালিকা থেকে সরান
            </Button>
          ) : null}
          {confirming ? (
            <>
              <SubmitButton
                name="intent"
                value="archive"
                pending={pendingValue === "archive"}
                disabled={pending}
                variant="destructive"
                label="হ্যাঁ, সরিয়ে দিন"
                pendingLabel="সরানো হচ্ছে..."
              />
              <Button
                type="button"
                variant="ghost"
                onClick={() => setConfirming(false)}
              >
                না, থাক
              </Button>
            </>
          ) : null}
        </div>
      </form>
    </div>
  )
}
