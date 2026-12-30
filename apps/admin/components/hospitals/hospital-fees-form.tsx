"use client"

import { useState } from "react"
import type {
  AdminHospitalSectionsSchema,
  AdminSourceItemSchema,
} from "@arogdisha/contracts"
import { Plus, Trash2 } from "lucide-react"
import type { z } from "zod"
import { Button } from "@arogdisha/ui/components/ui/button"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { saveHospitalFees } from "@/actions/hospital.action"
import { useAdminForm } from "@/lib/use-admin-form"

export function HospitalFeesForm({
  sections,
  sources,
}: {
  sections: z.output<typeof AdminHospitalSectionsSchema>
  sources: z.output<typeof AdminSourceItemSchema>[]
}) {
  const [rows, setRows] = useState(sections.fees)
  // Reload saved rows without losing the save message.
  const [version, setVersion] = useState(sections.version)
  if (version !== sections.version) {
    setVersion(sections.version)
    setRows(sections.fees)
  }
  const { state, pending, formProps } = useAdminForm(
    saveHospitalFees.bind(null, sections.facilityId, sections.version),
  )
  return (
    <form
      {...formProps}
      className="space-y-4 rounded-xl border border-border bg-card p-6"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-primary">টিকিট ও সরকারি ফি</h2>
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            setRows((values) => [
              ...values,
              {
                id: crypto.randomUUID(),
                serviceName: "",
                feeBdt: null,
                counterLocation: null,
                sourceId: null,
                lastVerifiedAt: null,
              },
            ])
          }
        >
          <Plus className="size-4" aria-hidden="true" /> ফি যোগ
        </Button>
      </div>
      {state.message && (
        <FormAlert
          variant={state.status === "error" ? "error" : "success"}
          message={state.message}
        />
      )}
      {rows.map((row) => (
        <div
          key={row.id}
          className="grid gap-3 rounded-lg border border-border p-4 sm:grid-cols-2"
        >
          <input type="hidden" name="rowId" value={row.id} />
          <FormInput
            id={`fee-name-${row.id}`}
            name={`${row.id}.serviceName`}
            label="সেবা বা টিকিটের নাম"
            defaultValue={row.serviceName}
            required
            placeholder="যেমন: বহির্বিভাগের টিকিট"
            error={state.errors?.[`${row.id}.serviceName`]}
          />
          <FormInput
            id={`fee-amount-${row.id}`}
            name={`${row.id}.feeBdt`}
            label="নির্ধারিত ফি, টাকা (ঐচ্ছিক)"
            inputMode="decimal"
            defaultValue={row.feeBdt ?? ""}
            placeholder="যেমন: ১০"
            hint="নিশ্চিত না হলে খালি রাখুন।"
            error={state.errors?.[`${row.id}.feeBdt`]}
          />
          <FormInput
            id={`fee-counter-${row.id}`}
            name={`${row.id}.counterLocation`}
            label="কাউন্টারের অবস্থান (ঐচ্ছিক)"
            defaultValue={row.counterLocation ?? ""}
            placeholder="যেমন: নিচতলা, ২ নম্বর কাউন্টার"
            error={state.errors?.[`${row.id}.counterLocation`]}
          />
          <FormSelect
            id={`fee-source-${row.id}`}
            name={`${row.id}.sourceId`}
            label="উৎস (ঐচ্ছিক)"
            defaultValue={row.sourceId ?? ""}
            placeholder="যেমন: হাসপাতালের ফি তালিকা"
            options={[
              { value: "", label: "উৎস নেই" },
              ...sources.map(({ id, name }) => ({ value: id, label: name })),
            ]}
            error={state.errors?.[`${row.id}.sourceId`]}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit text-destructive"
            onClick={() =>
              setRows((values) => values.filter(({ id }) => id !== row.id))
            }
          >
            <Trash2 className="size-4" aria-hidden="true" /> ফি সরান
          </Button>
        </div>
      ))}
      {!rows.length && (
        <p className="text-sm text-muted-foreground">ফি রেকর্ড পাওয়া যায়নি।</p>
      )}
      <SubmitButton
        pending={pending}
        label="ফি সংরক্ষণ করুন"
        pendingLabel="সংরক্ষণ হচ্ছে..."
      />
    </form>
  )
}
