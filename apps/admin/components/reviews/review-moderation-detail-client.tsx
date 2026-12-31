"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, ExternalLink } from "lucide-react"

import { moderateReview } from "@/actions/moderation.action"
import { statusBadge } from "@/lib/admin-display"
import { useAdminForm } from "@/lib/use-admin-form"
import { reviewTarget } from "@/lib/moderation-display"
import type { AdminReviewQueueItemSchema } from "@arogdisha/contracts/validators/community"
import type { z } from "zod"
import { AdminStatusBadge } from "@/components/shared/admin-status-badge"
import { FormAlert } from "@arogdisha/ui/components/common/form-alert"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormTextarea } from "@arogdisha/ui/components/common/form-textarea"
import { PageBreadcrumb } from "@arogdisha/ui/components/common/page-breadcrumb"
import { SubmitButton } from "@arogdisha/ui/components/common/submit-button"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Checkbox } from "@arogdisha/ui/components/ui/checkbox"
import { Label } from "@arogdisha/ui/components/ui/label"

type ReviewModerationDetailClientProps = {
  review: z.output<typeof AdminReviewQueueItemSchema>
}

const MODERATION_CHECKS = [
  { id: "consent", label: "প্রকাশের সম্মতি নিশ্চিত" },
  { id: "no-phi", label: "কোনো ব্যক্তিগত স্বাস্থ্য তথ্য নেই" },
  { id: "no-defamation", label: "ভিত্তিহীন ব্যক্তিগত অভিযোগ নেই" },
  { id: "service-exp", label: "রিভিউটি সেবার অভিজ্ঞতা সম্পর্কিত" },
] as const

export function ReviewModerationDetailClient({
  review,
}: ReviewModerationDetailClientProps) {
  const { state, pending, pendingValue, formProps } = useAdminForm(
    moderateReview.bind(null, review.id, review.updatedAt),
  )
  const closed = pending || review.status !== "PENDING"
  const [checkedIds, setCheckedIds] = useState<string[]>([])

  const target = reviewTarget(review)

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
          { label: "রেটিং ও রিভিউ", href: "/reviews" },
          { label: review.id },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-primary sm:text-3xl">
            মডারেশন বিস্তারিত
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            রিভিউয়ের প্রসঙ্গ পড়ুন, শনাক্তকারী তথ্য বাদ দিন এবং নথিভুক্ত সিদ্ধান্ত নিন।
          </p>
        </div>

        <Button
          variant="outline"
          size="default"
          className="gap-1.5 text-primary"
          render={<Link href="/reviews" />}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>সব রিভিউ</span>
        </Button>
      </div>

      <form {...formProps} className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-5 rounded-xl border border-border bg-card p-6 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-primary">
                {review.authorName}
              </h2>
              <p className="text-sm text-muted-foreground">
                {review.rejectionFeedback?.reason}
              </p>
            </div>
            <AdminStatusBadge {...statusBadge(review.status)} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-accent/50 px-4 py-3 text-sm">
            <div>
              <span className="text-muted-foreground">
                সংশ্লিষ্ট {target.title}:{" "}
              </span>
              <span className="font-bold text-primary">{target.name}</span>
            </div>
            {target.url && (
              <Link
                href={target.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-action underline-offset-4 hover:underline"
              >
                <span>ওয়েবসাইটে প্রোফাইল দেখুন</span>
                <ExternalLink className="size-3.5" aria-hidden="true" />
              </Link>
            )}
          </div>

          <div className="space-y-2 rounded-lg border border-border bg-muted/50 p-4">
            <p className="text-lg font-bold text-primary">
              রেটিং: {review.rating}
            </p>
            <p className="text-base text-foreground">{review.comment}</p>
          </div>

          <FormTextarea
            id="redacted-text"
            name="redactedComment"
            label="ব্যক্তিগত তথ্য বাদ দিয়ে প্রকাশিতব্য টেক্সট"
            required
            rows={3}
            defaultValue={review.redactedComment ?? review.comment}
            placeholder="যেমন: সেবা ভালো ছিল, তবে অপেক্ষা একটু বেশি করতে হয়েছে।"
            error={state.errors?.redactedComment}
          />

          <label className="flex items-center gap-2 text-sm">
            <Checkbox name="removeVisitContext" value="on" /> প্রকাশ থেকে ভিজিটের
            প্রসঙ্গ বাদ দিন
          </label>
          <FormInput
            id="entity-chamber"
            name="entityAndChamber"
            label="নির্বাচিত প্রতিষ্ঠান / ডাক্তার ও চেম্বার"
            readOnly
            defaultValue={review.visitContext ?? target.name}
          />
        </div>

        <aside className="space-y-4 rounded-xl border border-border bg-card p-6 lg:col-span-5">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-primary">সিদ্ধান্ত</h2>
            <p className="text-sm text-muted-foreground">
              প্রকাশ করলে তা মোট রেটিংয়ে প্রভাব ফেলবে।
            </p>
          </div>

          {state.status !== "idle" && state.message ? (
            <FormAlert
              variant={state.status === "success" ? "success" : "error"}
              message={state.message}
            />
          ) : null}

          <div className="space-y-3 border-y border-border py-4">
            {MODERATION_CHECKS.map((item) => (
              <div key={item.id} className="flex items-start gap-2.5">
                <Checkbox
                  id={`mod-${item.id}`}
                  checked={checkedIds.includes(item.id)}
                  onCheckedChange={() => toggleCheck(item.id)}
                />
                <Label
                  htmlFor={`mod-${item.id}`}
                  className="cursor-pointer text-sm leading-snug text-foreground"
                >
                  {item.label}
                </Label>
              </div>
            ))}
          </div>

          <FormTextarea
            id="moderation-reason"
            name="reason"
            label="মডারেশনের কারণ"
            required
            rows={3}
            placeholder="যেমন: লেখায় ব্যক্তিগত তথ্য নেই, নীতিমালা মেনে লেখা"
            error={state.errors?.reason}
          />

          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
            <SubmitButton
              name="decision"
              value="approve"
              pending={pendingValue === "approve"}
              disabled={
                closed || checkedIds.length !== MODERATION_CHECKS.length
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
              disabled={closed}
              variant="destructive"
              label="বাতিল / ব্যক্তিগত রাখুন"
              pendingLabel="সংরক্ষণ হচ্ছে..."
            />
          </div>
        </aside>
      </form>
    </div>
  )
}
