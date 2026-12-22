"use client"

import { useState } from "react"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import type { SelectOption, ServiceFeeDraft } from "@/types/contribute.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Input } from "@arogdisha/ui/components/ui/input"
import { Label } from "@arogdisha/ui/components/ui/label"

import type { ContributionClinicServiceSchema } from "@arogdisha/contracts"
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
}: {
  title: string
  description: string
  tests?: readonly SelectOption[]
  initial?: readonly z.output<typeof ContributionClinicServiceSchema>[]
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

  const payload = items.flatMap((item) => {
    if (
      !item.serviceName &&
      !item.testId &&
      !item.publishedFee &&
      !item.unitOrType &&
      !item.effectiveNote
    )
      return []
    return [
      {
        serviceName: item.serviceName,
        serviceFeeBdt: item.publishedFee.trim() || null,
        unit: item.unitOrType || undefined,
        evidence: item.effectiveNote || undefined,
        ...(item.testId ? { testId: item.testId } : {}),
      },
    ]
  })
  return (
    <div className="space-y-4 rounded-xl border border-border bg-muted/60 p-4 sm:p-5">
      <input type="hidden" name="services" value={JSON.stringify(payload)} />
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
                সেবা / পরীক্ষা {index + 1}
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
                label="প্রকাশিত পরীক্ষার তালিকা"
                options={[{ value: "none", label: "সাধারণ সেবা" }, ...tests]}
                value={item.testId || "none"}
                onValueChange={(value) =>
                  onChange(item.id, "testId", value === "none" ? "" : value)
                }
                hint="ফি যোগ করতে তালিকা থেকে পরীক্ষা নির্বাচন করুন।"
              />
            ) : null}
            <div className="space-y-1.5">
              <Label htmlFor={`${item.id}-name`}>সেবা বা পরীক্ষার নাম</Label>
              <Input
                id={`${item.id}-name`}
                value={item.serviceName}
                onChange={(event) =>
                  onChange(item.id, "serviceName", event.target.value)
                }
                placeholder="সেবা বা পরীক্ষার নাম"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor={`${item.id}-fee`}>প্রকাশিত ফি (৳)</Label>
                <Input
                  id={`${item.id}-fee`}
                  value={item.publishedFee}
                  onChange={(event) =>
                    onChange(item.id, "publishedFee", event.target.value)
                  }
                  placeholder="প্রকাশিত ফি / জানা নেই"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={`${item.id}-unit`}>একক বা পরীক্ষার ধরন</Label>
                <Input
                  id={`${item.id}-unit`}
                  value={item.unitOrType}
                  onChange={(event) =>
                    onChange(item.id, "unitOrType", event.target.value)
                  }
                  placeholder="যেমন প্রতি পরীক্ষা"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`${item.id}-effective`}>কার্যকর তারিখ ও উৎস</Label>
              <Input
                id={`${item.id}-effective`}
                value={item.effectiveNote}
                onChange={(event) =>
                  onChange(item.id, "effectiveNote", event.target.value)
                }
                placeholder="প্রকাশিত মূল্যতালিকা / নোটিশ"
              />
            </div>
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
        ফি অজানা হলে খালি রাখুন; অনুমান বা অযাচাইকৃত মূল্য প্রকাশ হবে না।
      </p>
    </div>
  )
}
