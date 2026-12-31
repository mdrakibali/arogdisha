"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { moderateContribution } from "@/actions/moderation.action"
import { formatAdminDate, statusBadge } from "@/lib/admin-display"
import { contributionTitle } from "@/lib/moderation-display"
import { useAdminForm } from "@/lib/use-admin-form"
import type { AdminContributionDetailSchema } from "@arogdisha/contracts/validators/community"
import type { z } from "zod"
import {
  CONTRIBUTION_CATEGORY_LABELS,
  type AdminSourceItemSchema,
} from "@arogdisha/contracts"
import { SubmissionSourceFields } from "@/components/submissions/submission-source-fields"
import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { SubmissionEvidence } from "@/components/submissions/submission-evidence"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Checkbox } from "@arogdisha/ui/components/ui/checkbox"
import { Label } from "@arogdisha/ui/components/ui/label"

type SubmissionReviewClientProps = {
  submission: z.output<typeof AdminContributionDetailSchema>
  /** Absent when this moderator may not manage sources. */
  sources?: z.output<typeof AdminSourceItemSchema>[]
  /** Names for the record ids inside a submission. */
  recordNames: Readonly<Record<string, string>>
}

const editorPaths = new Map([
  ["doctor", "/doctors"],
  ["hospital", "/hospitals"],
  ["clinic_diagnostic", "/clinics"],
  ["blood_bank", "/blood-banks"],
  ["pharmacy", "/pharmacies-ambulances"],
  ["ambulance", "/pharmacies-ambulances"],
  ["test_price", "/test-prices"],
])

const REVIEW_CHECKS = [
  { id: "identity", label: "পরিচয় ও ঠিকানা যাচাই করা হয়েছে" },
  { id: "no-duplicate", label: "বিদ্যমান রেকর্ডের সাথে ডুপ্লিকেট নেই" },
  { id: "source", label: "বৈধ উৎস বা প্রমাণ সংযুক্ত আছে" },
  { id: "policy", label: "ব্যক্তিগত মেডিক্যাল তথ্য বা অভিযোগ নেই" },
] as const

export function SubmissionReviewClient({
  submission,
  sources,
  recordNames,
}: SubmissionReviewClientProps) {
  const { state, pending, pendingValue, formProps } = useAdminForm(
    moderateContribution.bind(null, submission.id, submission.version),
  )
  const closed = pending || submission.status !== "PENDING"
  const [checkedIds, setCheckedIds] = useState<string[]>([])
  const editorPath = editorPaths.get(submission.targetEntityType ?? "")
  const editorHref =
    editorPath && submission.targetEntityId
      ? `${editorPath}/${encodeURIComponent(submission.targetEntityId)}`
      : undefined

  function toggleCheck(id: string) {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  return (
    <div className="space-y-6">
      <PageBreadcrumb
        LinkComponent={Link}
        items={[
          { label: "ওভারভিউ", href: "/" },
          { label: "নতুন তথ্য ও সংশোধন", href: "/submissions" },
          { label: contributionTitle(submission) },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-primary sm:text-3xl">
            অবদান ও সংশোধন পর্যালোচনা
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            প্রস্তাবিত তথ্য, প্রমাণ ও ডুপ্লিকেট যাচাই করে অনুমোদন বা সংশোধনের সিদ্ধান্ত
            নিন।
          </p>
        </div>

        <Button
          variant="outline"
          size="default"
          className="gap-1.5 text-primary"
          render={<Link href="/submissions" />}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>সব অনুরোধ</span>
        </Button>
      </div>

      <form {...formProps} className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-xl border border-border bg-card p-6 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-primary">
                {contributionTitle(submission)}
              </h2>
              <p className="text-sm text-muted-foreground">
                {CONTRIBUTION_CATEGORY_LABELS[submission.category]}
              </p>
            </div>
            <AdminStatusBadge {...statusBadge(submission.status)} />
          </div>

          <SubmissionEvidence
            submission={submission}
            recordNames={recordNames}
          />
        </div>

        <aside className="space-y-4 rounded-xl border border-border bg-card p-6 lg:col-span-5">
          <h2 className="text-xl font-bold text-primary">সিদ্ধান্ত</h2>

          {state.status !== "idle" && state.message ? (
            <FormAlert
              variant={state.status === "success" ? "success" : "error"}
              message={state.message}
            />
          ) : null}

          <div className="space-y-3 border-y border-border py-4">
            {REVIEW_CHECKS.map((item) => (
              <div key={item.id} className="flex items-start gap-2.5">
                <Checkbox
                  id={`sub-chk-${item.id}`}
                  checked={checkedIds.includes(item.id)}
                  onCheckedChange={() => toggleCheck(item.id)}
                />
                <Label
                  htmlFor={`sub-chk-${item.id}`}
                  className="cursor-pointer text-sm leading-snug text-foreground"
                >
                  {item.label}
                </Label>
              </div>
            ))}
          </div>

          {submission.status === "PENDING" && sources ? (
            <SubmissionSourceFields
              sources={sources}
              sourceNote={submission.sourceNote}
              errors={state.errors}
            />
          ) : null}

          <FormTextarea
            id="sub-reason"
            name="reason"
            label="সিদ্ধান্তের কারণ"
            required
            rows={3}
            placeholder="যেমন: ক্লিনিকে ফোন করে তথ্য মিলিয়ে দেখেছি"
            error={state.errors?.reason}
          />

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
            <Button
              variant="outline"
              className="text-primary"
              render={editorHref ? <Link href={editorHref} /> : undefined}
              disabled={!editorHref}
            >
              রেকর্ড এডিটর খুলুন
            </Button>
            <SubmitButton
              name="decision"
              value="approve"
              pending={pendingValue === "approve"}
              disabled={
                closed ||
                submission.conflict ||
                checkedIds.length !== REVIEW_CHECKS.length
              }
              label="অনুমোদন ও প্রকাশ করুন"
              pendingLabel="প্রকাশ হচ্ছে..."
            />
            <SubmitButton
              name="decision"
              value="changes"
              pending={pendingValue === "changes"}
              disabled={closed}
              variant="outline"
              className="text-primary"
              label="সংশোধন চান"
              pendingLabel="পাঠানো হচ্ছে..."
            />
            <SubmitButton
              name="decision"
              value="reject"
              pending={pendingValue === "reject"}
              variant="destructive"
              disabled={closed}
              label="বাতিল করুন"
              pendingLabel="সংরক্ষণ হচ্ছে..."
            />
          </div>
        </aside>
      </form>
      <section className="space-y-3 rounded-xl border border-border bg-card p-6">
        <h2 className="text-lg font-bold text-primary">মডারেশনের ইতিহাস</h2>
        {submission.appliedAt && (
          <p className="text-sm text-muted-foreground">
            প্রকাশিত হয়েছে {formatAdminDate(submission.appliedAt)}
          </p>
        )}
        {submission.moderationHistory.length === 0 && (
          <p className="text-sm text-muted-foreground">
            এখনও কোনো সিদ্ধান্ত নেই।
          </p>
        )}
        <ul className="space-y-2">
          {submission.moderationHistory.map((decision, index) => (
            <li
              key={`${decision.createdAt}-${index}`}
              className="rounded-lg border border-border p-3 text-sm"
            >
              <AdminStatusBadge {...statusBadge(decision.decision)} /> ·{" "}
              {formatAdminDate(decision.createdAt)} · {decision.reason}
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
