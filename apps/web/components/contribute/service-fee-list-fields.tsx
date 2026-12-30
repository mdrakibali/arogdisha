"use client"

import { useState } from "react"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import type { SelectOption, ServiceFeeDraft } from "@/types/contribute.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import type { FormFieldErrors } from "@arogdisha/ui/types/form.type"

import type { ContributionClinicServiceSchema } from "@arogdisha/contracts"
import { toBengaliNumber } from "@arogdisha/utils"
import type { z } from "zod"

type Draft = ServiceFeeDraft & { testId: string }

const emptyRow = (id: string): Draft => ({
  id,
  serviceName: "",
  publishedFee: "",
  unitOrType: "",
  effectiveNote: "",
  testId: "",
})

export function ServiceFeeListFields({
  title,
  description,
  tests,
  initial,
  errors,
}: {
  title: string
  description: string
  tests?: readonly SelectOption[]
  initial?: readonly z.output<typeof ContributionClinicServiceSchema>[]
  errors?: FormFieldErrors
}) {
  const [items, setItems] = useState<Draft[]>(() =>
    initial?.length
      ? initial.map((row, index) => ({
          id: `service-${index}`,
          serviceName: row.serviceName,
          publishedFee: row.serviceFeeBdt ?? "",
          unitOrType: row.unit ?? "",
          effectiveNote: row.evidence ?? "",
          testId: row.testId ?? "",
        }))
      : [emptyRow("service-initial")],
  )

  function onChange(id: string, field: keyof Omit<Draft, "id">, value: string) {
    setItems((rows) =>
      rows.map((row) =>
        row.id === id
          ? {
              ...row,
              [field]: value,
              ...(field === "testId" && value
                ? {
                    serviceName:
                      tests?.find((test) => test.value === value)?.label ??
                      row.serviceName,
                  }
                : {}),
            }
          : row,
      ),
    )
  }

  const filled = items.filter(
    (item) =>
      item.testId ||
      [
        item.serviceName,
        item.publishedFee,
        item.unitOrType,
        item.effectiveNote,
      ].some((text) => text.trim()),
  )
  const payload = filled.map((item) => ({
    serviceName: item.serviceName,
    serviceFeeBdt: item.publishedFee.trim() || null,
    unit: item.unitOrType.trim() || undefined,
    evidence: item.effectiveNote.trim() || undefined,
    ...(item.testId ? { testId: item.testId } : {}),
  }))
  const errorOf = (id: string, field: string) =>
    errors?.[`services.${id}.${field}`]
  return (
    <div className="space-y-4 rounded-xl border border-border bg-muted/60 p-4 sm:p-5">
      <input type="hidden" name="services" value={JSON.stringify(payload)} />
      <input
        type="hidden"
        name="serviceKeys"
        value={filled.map((item) => item.id).join(",")}
      />
      <div className="space-y-1">
        <h2 className="text-xl font-bold text-primary sm:text-2xl">{title}</h2>
        <p className="text-sm text-muted-foreground sm:text-base">
          {description}
        </p>
      </div>

      <div className="space-y-4">
        {items.map((item, index) => (
          <div
            key={item.id}
            className="space-y-3 rounded-lg border border-border bg-background p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-primary sm:text-lg">
                সেবা / পরীক্ষা {toBengaliNumber(index + 1)}
              </h3>
              {items.length > 1 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setItems((rows) => rows.filter((row) => row.id !== item.id))
                  }
                  className="text-destructive hover:text-destructive"
                >
                  মুছুন
                </Button>
              ) : null}
            </div>

            {tests ? (
              <FormSelect
                id={`${item.id}-test`}
                name={`${item.id}-test`}
                label="তালিকা থেকে পরীক্ষা"
                placeholder="পরীক্ষা বাছুন"
                options={[
                  { value: "none", label: "তালিকায় নেই / সাধারণ সেবা" },
                  ...tests,
                ]}
                value={item.testId || "none"}
                onValueChange={(value) =>
                  onChange(item.id, "testId", value === "none" ? "" : value)
                }
                hint="ফি দিতে চাইলে তালিকা থেকে পরীক্ষাটি বাছুন।"
                error={errorOf(item.id, "testId")}
              />
            ) : null}
            <FormInput
              id={`${item.id}-name`}
              label="সেবা বা পরীক্ষার নাম"
              value={item.serviceName}
              onChange={(event) =>
                onChange(item.id, "serviceName", event.target.value)
              }
              placeholder={
                tests ? "যেমন: রক্তের সুগার পরীক্ষা" : "যেমন: রক্তের গ্রুপ পরীক্ষা"
              }
              error={errorOf(item.id, "serviceName")}
            />

            <div className="grid gap-3 sm:grid-cols-2">
              <FormInput
                id={`${item.id}-fee`}
                label="ফি (৳)"
                inputMode="decimal"
                value={item.publishedFee}
                onChange={(event) =>
                  onChange(item.id, "publishedFee", event.target.value)
                }
                placeholder="যেমন: ৩০০"
                error={errorOf(item.id, "serviceFeeBdt")}
              />
              <FormInput
                id={`${item.id}-unit`}
                label="কিসের জন্য এই ফি"
                value={item.unitOrType}
                onChange={(event) =>
                  onChange(item.id, "unitOrType", event.target.value)
                }
                placeholder="যেমন: প্রতি পরীক্ষা"
                error={errorOf(item.id, "unit")}
              />
            </div>

            <FormInput
              id={`${item.id}-effective`}
              label="এই ফি কোথায় দেখেছেন (ঐচ্ছিক)"
              value={item.effectiveNote}
              onChange={(event) =>
                onChange(item.id, "effectiveNote", event.target.value)
              }
              placeholder="যেমন: কাউন্টারের মূল্যতালিকা, এই মাসের"
              error={errorOf(item.id, "evidence")}
            />
          </div>
        ))}
      </div>

      <Button
        type="button"
        variant="outline"
        size="lg"
        disabled={items.length >= 20}
        onClick={() =>
          setItems((rows) => [...rows, emptyRow(crypto.randomUUID())])
        }
        className="w-full text-base font-semibold text-primary"
      >
        আরও সেবা বা পরীক্ষা যোগ করুন
      </Button>

      <p className="text-xs text-muted-foreground sm:text-sm">
        ফি জানা না থাকলে খালি রাখুন। আন্দাজে কোনো টাকার অঙ্ক দেবেন না।
      </p>
    </div>
  )
}
