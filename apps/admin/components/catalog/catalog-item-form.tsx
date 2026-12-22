"use client"

import { useActionState, useState } from "react"
import Link from "next/link"
import {
  Activity,
  ArrowLeft,
  Baby,
  Bone,
  Brain,
  Eye,
  HeartPulse,
  type LucideIcon,
  Pill,
  Stethoscope,
} from "lucide-react"

import { saveCatalogItem } from "@/actions/catalog.action"
import type { AdminActionState } from "@/lib/admin-action"
import type {
  AdminMedicalTestItem,
  AdminSpecialtyItem,
} from "@arogdisha/contracts"
import {
  ADMIN_SPECIALTY_ICON_OPTIONS,
  ADMIN_TEST_CATEGORY_OPTIONS,
} from "@/constants/navigation.constant"
import type { CatalogItemFormProps, SpecialtyIconKey } from "@/types/admin.type"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { Button } from "@arogdisha/ui/components/ui/button"

const SPECIALTY_ICONS: Record<SpecialtyIconKey, LucideIcon> = {
  stethoscope: Stethoscope,
  "heart-pulse": HeartPulse,
  baby: Baby,
  bone: Bone,
  brain: Brain,
  eye: Eye,
  activity: Activity,
  pill: Pill,
}

export function CatalogItemForm({
  kind,
  backHref,
  backLabel,
  title,
  description,
  item,
}: CatalogItemFormProps & {
  item?: AdminMedicalTestItem | AdminSpecialtyItem
}) {
  const [state, formAction] = useActionState(
    saveCatalogItem.bind(null, kind, item?.id),
    {
      status: "idle",
    } satisfies AdminActionState,
  )
  const [category, setCategory] = useState<string>(
    item && "category" in item ? item.category : "blood",
  )
  const [iconName, setIconName] = useState<string>(
    (item && "iconName" in item ? item.iconName : null) ?? "stethoscope",
  )

  const PreviewIcon =
    SPECIALTY_ICONS[iconName as SpecialtyIconKey] ?? Stethoscope

  return (
    <div className="space-y-6">
      <PageBreadcrumb
        items={[
          { label: "ওভারভিউ", href: "/" },
          { label: backLabel, href: backHref },
          { label: item ? "সম্পাদনা" : "নতুন যোগ" },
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

        <FormInput
          id="cat-name"
          name="name"
          label={kind === "specialty" ? "বিশেষজ্ঞতার নাম" : "টেস্টের নাম"}
          required
          defaultValue={item?.name ?? ""}
          placeholder={
            kind === "specialty"
              ? "যেমন: মেডিসিন ও হৃদরোগ"
              : "যেমন: সম্পূর্ণ রক্ত পরীক্ষা (CBC)"
          }
          error={state.errors?.name}
        />

        {kind === "specialty" ? (
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <FormSelect
                  id="cat-icon"
                  name="area"
                  label="আইকন নির্বাচন করুন"
                  required
                  value={iconName}
                  onValueChange={setIconName}
                  options={ADMIN_SPECIALTY_ICON_OPTIONS}
                />
              </div>
              <div
                className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-accent/60 text-primary"
                aria-label="আইকন প্রিভিউ"
              >
                <PreviewIcon className="size-5" aria-hidden="true" />
              </div>
            </div>

            <FormInput
              id="cat-desc"
              name="sourceNote"
              label="সংক্ষিপ্ত বিবরণ (ঐচ্ছিক)"
              defaultValue={
                item && "description" in item ? (item.description ?? "") : ""
              }
              placeholder="যেমন: জ্বর, ডায়াবেটিস ও সাধারণ রোগের চিকিৎসা"
            />
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            <FormSelect
              id="cat-category"
              name="area"
              label="টেস্টের ধরন (ক্যাটাগরি)"
              required
              value={category}
              onValueChange={setCategory}
              options={ADMIN_TEST_CATEGORY_OPTIONS}
            />

            <FormInput
              id="cat-short"
              name="sourceNote"
              label="সংক্ষিপ্ত নাম (ঐচ্ছিক)"
              defaultValue={
                item && "shortName" in item ? (item.shortName ?? "") : ""
              }
              placeholder="যেমন: CBC"
            />
          </div>
        )}

        <div className="flex justify-end">
          <SubmitButton
            label={item ? "আপডেট সংরক্ষণ করুন" : "তালিকায় যোগ করুন"}
            pendingLabel="সংরক্ষণ হচ্ছে..."
          />
        </div>
      </form>
    </div>
  )
}
