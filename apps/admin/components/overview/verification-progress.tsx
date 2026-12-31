import Link from "next/link"
import { CheckCircle2, ShieldCheck } from "lucide-react"

import { Button } from "@arogdisha/ui/components/ui/button"

const number = new Intl.NumberFormat("bn-BD")

/** Verified against unverified places, as one readable bar. */
export function VerificationProgress({
  verified,
  unverified,
}: {
  readonly verified: number
  readonly unverified: number
}) {
  const total = verified + unverified
  const percent = total ? Math.round((verified / total) * 100) : 0
  const allDone = unverified === 0 && total > 0

  return (
    <section
      aria-labelledby="verification-progress-heading"
      className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <h2
          id="verification-progress-heading"
          className="text-xl font-bold text-primary"
        >
          প্রতিষ্ঠানের তথ্য যাচাই
        </h2>
        <span
          className={
            allDone
              ? "inline-flex items-center gap-1 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-action sm:text-sm"
              : "inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-xs font-bold text-primary sm:text-sm"
          }
        >
          {allDone ? (
            <CheckCircle2 className="size-3.5" aria-hidden="true" />
          ) : null}
          {number.format(percent)}%
        </span>
      </div>

      <p className="text-3xl font-bold text-primary sm:text-4xl">
        {number.format(verified)}
        <span className="text-base font-medium text-muted-foreground sm:text-lg">
          {" "}
          / {number.format(total)} টি যাচাই হয়েছে
        </span>
      </p>

      <div
        role="img"
        aria-label={`${number.format(percent)} শতাংশ যাচাই হয়েছে`}
        className="h-3 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-action transition-all"
          style={{ width: `${percent}%` }}
        />
      </div>

      <p className="text-sm text-muted-foreground sm:text-base">
        {unverified
          ? `আরও ${number.format(unverified)}টি প্রতিষ্ঠানের ঠিকানা, নম্বর ও সময় ফোন করে মিলিয়ে যাচাই চিহ্ন দিন।`
          : "সব প্রতিষ্ঠান যাচাই করা আছে।"}
      </p>

      <Button
        variant={unverified > 0 ? "action" : "outline"}
        className="min-h-10 gap-1.5 rounded-xl"
        render={<Link href="/verification" />}
      >
        <ShieldCheck className="size-4" aria-hidden="true" />
        {unverified > 0 ? "যাচাই শুরু করুন" : "সব যাচাই দেখুন"}
      </Button>
    </section>
  )
}
