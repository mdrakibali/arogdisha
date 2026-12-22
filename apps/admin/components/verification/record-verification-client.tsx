"use client"

import { useActionState, useState } from "react"

import { submitVerification } from "@/actions/verification.action"
import type { AdminActionState } from "@/lib/admin-action"
import { formatAdminDate } from "@/lib/admin-display"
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

const VERIFICATION_CHECKS = [
  { id: "identity", label: "প্রতিষ্ঠানের পরিচয় মিলিয়ে দেখা হয়েছে" },
  { id: "contact", label: "প্রকাশিত যোগাযোগ নম্বর যাচাই হয়েছে" },
  { id: "location", label: "অবস্থান / Google Maps লিঙ্ক নিশ্চিত" },
  { id: "license", label: "প্রযোজ্য ক্ষেত্রে লাইসেন্স নিশ্চিত" },
] as const

export function RecordVerificationClient({
  record,
  sources,
}: {
  record: z.output<typeof AdminVerificationQueueItemSchema>
  sources: z.output<typeof AdminSourceItemSchema>[]
}) {
  const [source, setSource] = useState(record.sourceId ?? "")

  const initialState: AdminActionState = { status: "idle" }
  const [state, formAction] = useActionState(
    submitVerification.bind(null, {
      entityType: record.entityType,
      entityId: record.entityId,
      expectedVersion: record.version,
      sourceId: record.sourceId,
    }),
    initialState,
  )
  const [checkedIds, setCheckedIds] = useState<string[]>([])

  function toggleCheck(id: string) {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  return (
    <form
      action={formAction}
      className="grid items-start gap-6 lg:grid-cols-12"
      noValidate
    >
      <div className="space-y-5 rounded-xl border border-border bg-card p-6 lg:col-span-7">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-primary">প্রতিষ্ঠানের রেকর্ড</h2>
          <p className="text-sm text-muted-foreground">{record.name}</p>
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
          options={sources.map(({ id, name }) => ({ value: id, label: name }))}
        />
        <FormTextarea
          id="verification-evidence"
          name="evidenceNotes"
          label="প্রমাণ ও পর্যবেক্ষণ নোট"
          rows={3}
          placeholder="প্রমাণ ও পর্যালোচনাকারীর পর্যবেক্ষণ লিখুন"
        />
      </div>

      <aside className="space-y-4 rounded-xl border border-border bg-card p-6 lg:col-span-5">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-primary">যাচাই চেকলিস্ট</h2>
          <p className="text-sm text-muted-foreground">
            শুধুমাত্র যাচাইকৃত ক্ষেত্রগুলো অনুমোদন করুন।
          </p>
        </div>

        {state.status !== "idle" && state.message ? (
          <FormAlert
            variant={state.status === "success" ? "success" : "error"}
            message={state.message}
          />
        ) : null}

        <div className="space-y-3 border-y border-border py-4">
          {VERIFICATION_CHECKS.map((item) => {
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
          name="decisionReason"
          label="সিদ্ধান্তের কারণ (অডিটের জন্য আবশ্যক)"
          required
          rows={3}
          placeholder="অডিট লগের জন্য সিদ্ধান্তের কারণ লিখুন"
          error={state.errors?.decisionReason}
        />

        <div className="flex flex-col gap-2.5">
          <SubmitButton
            name="intent"
            value="pending"
            variant="outline"
            className="w-full text-primary"
            label="অপেক্ষমাণ হিসেবে সংরক্ষণ"
            pendingLabel="সংরক্ষণ হচ্ছে..."
          />
          <SubmitButton
            name="intent"
            value="approve"
            disabled={
              !source || checkedIds.length !== VERIFICATION_CHECKS.length
            }
            className="w-full"
            label="চেক করা ক্ষেত্র অনুমোদন করুন"
            pendingLabel="অনুমোদন হচ্ছে..."
          />
        </div>
      </aside>
    </form>
  )
}
