"use client"

import { useState } from "react"
import Link from "next/link"

import { submitVerification } from "@/actions/verification.action"
import { formatAdminDate } from "@/lib/admin-display"
import { auditEntityLabel, auditEventHref } from "@/lib/audit-display"
import { useAdminForm } from "@/lib/use-admin-form"
import { verificationChecks } from "@/lib/verification-display"
import type {
  AdminVerificationQueueItemSchema,
  AdminSourceItemSchema,
} from "@arogdisha/contracts"
import type { z } from "zod"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { Checkbox } from "@arogdisha/ui/components/ui/checkbox"
import { Label } from "@arogdisha/ui/components/ui/label"

export function RecordVerificationClient({
  record,
  sources,
}: {
  record: z.output<typeof AdminVerificationQueueItemSchema>
  sources: z.output<typeof AdminSourceItemSchema>[]
}) {
  const [source, setSource] = useState(record.sourceId ?? "")

  const { state, pending, pendingValue, formProps } = useAdminForm(
    submitVerification.bind(null, {
      entityType: record.entityType,
      entityId: record.entityId,
      expectedVersion: record.version,
      sourceId: record.sourceId,
    }),
  )
  const [checkedIds, setCheckedIds] = useState<string[]>([])
  const checks = verificationChecks(record.entityType)
  const recordHref = auditEventHref(record)

  function toggleCheck(id: string) {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  return (
    <form {...formProps} className="grid items-start gap-6 lg:grid-cols-12">
      <div className="space-y-5 rounded-xl border border-border bg-card p-6 lg:col-span-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-primary">
              {auditEntityLabel(record.entityType)}
            </h2>
            <p className="text-sm text-muted-foreground">{record.name}</p>
          </div>
          {recordHref ? (
            <Link
              href={recordHref}
              className="text-sm font-medium text-action underline-offset-4 hover:underline"
            >
              পুরো রেকর্ড দেখুন
            </Link>
          ) : null}
        </div>

        <dl className="divide-y divide-border border-t border-border">
          <div className="flex justify-between gap-4 py-3 text-sm">
            <dt className="text-muted-foreground">প্রকাশিত যোগাযোগ</dt>
            <dd className="font-semibold text-primary">
              {record.contactPhone ?? "—"}
            </dd>
          </div>
          <div className="flex justify-between gap-4 py-3 text-sm">
            <dt className="text-muted-foreground">রেজিস্ট্রি কোড</dt>
            <dd className="font-semibold text-primary">
              {record.registryCode ?? "—"}
            </dd>
          </div>
          <div className="flex justify-between gap-4 py-3 text-sm">
            <dt className="text-muted-foreground">সরকারি উৎস</dt>
            <dd className="font-semibold text-primary">
              {record.sourceName ?? "—"}
            </dd>
          </div>
          <div className="flex justify-between gap-4 py-3 text-sm">
            <dt className="text-muted-foreground">সর্বশেষ মাঠপর্যায়ের যাচাই</dt>
            <dd className="font-medium text-muted-foreground">
              {formatAdminDate(record.lastVerifiedAt)}
            </dd>
          </div>
        </dl>

        <FormSelect
          id="verification-source"
          name="sourceId"
          label="তথ্যসূত্র"
          value={source}
          onValueChange={setSource}
          placeholder="যেমন: DGHS ওয়েবসাইট"
          hint="অনুমোদন করতে উৎস বেছে নিন।"
          error={state.errors?.sourceId}
          options={sources.map(({ id, name }) => ({ value: id, label: name }))}
        />
        <FormTextarea
          id="verification-evidence"
          name="evidenceNotes"
          label="প্রমাণ ও পর্যবেক্ষণ নোট (ঐচ্ছিক)"
          error={state.errors?.evidenceNotes}
          rows={3}
          placeholder="যেমন: রেজিস্ট্রির নাম ও ঠিকানা মিলেছে"
        />
      </div>

      <aside className="space-y-4 rounded-xl border border-border bg-card p-6 lg:col-span-5">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-primary">যাচাই চেকলিস্ট</h2>
          <p className="text-sm text-muted-foreground">
            সব কটি নিজে মিলিয়ে দেখার পর অনুমোদন করুন।
          </p>
        </div>

        {state.status !== "idle" && state.message ? (
          <FormAlert
            variant={state.status === "success" ? "success" : "error"}
            message={state.message}
          />
        ) : null}

        <div className="space-y-3 border-y border-border py-4">
          {checks.map((item) => {
            const checked = checkedIds.includes(item.id)
            return (
              <div key={item.id} className="flex items-start gap-2.5">
                <Checkbox
                  id={`verify-${item.id}`}
                  checked={checked}
                  onCheckedChange={() => toggleCheck(item.id)}
                />
                <Label
                  htmlFor={`verify-${item.id}`}
                  className="cursor-pointer text-sm leading-snug text-foreground"
                >
                  {item.label}
                </Label>
              </div>
            )
          })}
        </div>

        <FormTextarea
          id="verification-reason"
          name="reason"
          label="সিদ্ধান্তের কারণ"
          required
          rows={3}
          placeholder="যেমন: ফোন করে নম্বর ও ঠিকানা নিশ্চিত করেছি"
          error={state.errors?.reason}
        />

        <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
          <SubmitButton
            name="intent"
            value="pending"
            pending={pendingValue === "pending"}
            variant="outline"
            disabled={pending}
            className="text-primary"
            label="অপেক্ষমাণ হিসেবে সংরক্ষণ"
            pendingLabel="সংরক্ষণ হচ্ছে..."
          />
          <SubmitButton
            name="intent"
            value="approve"
            pending={pendingValue === "approve"}
            disabled={pending || !source || checkedIds.length !== checks.length}
            label="যাচাইকৃত হিসেবে অনুমোদন করুন"
            pendingLabel="অনুমোদন হচ্ছে..."
          />
        </div>
      </aside>
    </form>
  )
}
