"use client"

import { useState, type SubmitEvent } from "react"
import Link from "next/link"
import { Plus, Trash2 } from "lucide-react"
import type {
  AdminBloodBankServicesSchema,
  AdminFacilityDetail,
} from "@arogdisha/contracts"
import type { z } from "zod"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { Button } from "@arogdisha/ui/components/ui/button"

import { saveFacilityServices } from "@/actions/facility-services.action"
import type { AdminActionState } from "@/lib/admin-action"
import { fieldErrors } from "@/lib/form-errors"
import { serviceRowSchema } from "@/validators/service-row.validator"

export function AdminFacilityServicesTab({
  record,
  bloodBank,
}: {
  record: AdminFacilityDetail
  bloodBank?: z.output<typeof AdminBloodBankServicesSchema>
}) {
  const [rows, setRows] = useState(
    bloodBank?.services.map((service) => ({
      id: service.id,
      name: service.serviceName,
      fee: service.serviceFeeBdt ?? "",
      sourceId: service.sourceId,
    })) ??
      record.services.map(({ serviceKey, label }) => ({
        id: serviceKey,
        name: label,
        fee: "",
        sourceId: null as string | null,
      })),
  )
  const [pending, setPending] = useState(false)
  const [result, setResult] = useState<AdminActionState>()
  const [newName, setNewName] = useState("")
  const [newFee, setNewFee] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>()

  function addRow(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = serviceRowSchema.safeParse({ name: newName, fee: newFee })
    setErrors(input.error && fieldErrors(input.error))
    if (!input.success) return
    setRows((prev) => [
      ...prev,
      {
        id: `service-${crypto.randomUUID()}`,
        sourceId: bloodBank ? record.sourceId : null,
        ...input.data,
      },
    ])
    setNewName("")
    setNewFee("")
  }

  return (
    <div className="space-y-4 rounded-xl border border-border bg-card p-6">
      <div className="space-y-1">
        <h2 className="text-lg font-bold text-primary">
          সেবা ও প্রকাশিত মূল্য তালিকা
        </h2>
        <p className="text-sm text-muted-foreground">
          ডায়াগনস্টিক পরীক্ষা বা ব্লাড ব্যাংকের সার্ভিস ফি যোগ ও হালনাগাদ করুন (রক্তের
          বিক্রয়মূল্য নয়)।
        </p>
      </div>

      {record.facilityType === "clinic_diagnostic" && (
        <Button
          variant="outline"
          render={<Link href={`/test-prices?facilityId=${record.id}`} />}
        >
          পরীক্ষার মূল্য দেখুন
        </Button>
      )}
      {result?.message && (
        <FormAlert
          variant={result.status === "error" ? "error" : "success"}
          message={Object.values(result.errors ?? {})[0] ?? result.message}
        />
      )}
      <form
        onSubmit={addRow}
        noValidate
        className="grid items-start gap-3 sm:grid-cols-[1fr_180px]"
      >
        <FormInput
          id="service-name"
          label="নতুন সেবার নাম"
          required
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          placeholder={
            bloodBank ? "যেমন: ক্রস ম্যাচিং" : "যেমন: ২৪ ঘণ্টা জরুরি সেবা"
          }
          error={errors?.name}
        />
        {bloodBank ? (
          <FormInput
            id="service-fee"
            label="সার্ভিস ফি, টাকা (ঐচ্ছিক)"
            inputMode="decimal"
            value={newFee}
            onChange={(event) => setNewFee(event.target.value)}
            placeholder="যেমন: ৩০০"
            error={errors?.fee}
          />
        ) : null}
        <Button
          type="submit"
          variant="outline"
          className="w-fit gap-1.5 text-primary sm:col-span-2"
          disabled={pending}
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>তালিকায় যোগ করুন</span>
        </Button>
      </form>

      <div className="space-y-2">
        {rows.map((row) => (
          <div
            key={row.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-4 py-2.5"
          >
            <div>
              <p className="text-sm font-semibold text-primary">{row.name}</p>
              <p className="text-xs text-muted-foreground">
                {row.fee || "তথ্য পাওয়া যায়নি"}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label={`${row.name} মুছুন`}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() =>
                setRows((prev) => prev.filter((item) => item.id !== row.id))
              }
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </Button>
          </div>
        ))}
      </div>
      <Button
        type="button"
        variant="action"
        disabled={pending}
        onClick={async () => {
          setPending(true)
          setResult(
            await saveFacilityServices(
              record.id,
              bloodBank?.version ?? record.version,
              rows,
            ),
          )
          setPending(false)
        }}
      >
        {pending ? "সংরক্ষণ হচ্ছে..." : "সেবা সংরক্ষণ করুন"}
      </Button>
    </div>
  )
}
