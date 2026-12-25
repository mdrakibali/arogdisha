import Link from "next/link"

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
  return (
    <section
      aria-labelledby="verification-progress-heading"
      className="space-y-4 rounded-xl border border-border bg-card p-6"
    >
      <h2
        id="verification-progress-heading"
        className="text-xl font-bold text-primary"
      >
        প্রতিষ্ঠানের তথ্য যাচাই
      </h2>
      <p className="text-4xl font-bold text-primary">
        {number.format(verified)}
        <span className="text-lg font-medium text-muted-foreground">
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
          className="h-full rounded-full bg-action"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="text-sm text-muted-foreground sm:text-base">
        {unverified
          ? "ফোন করে ঠিকানা, নম্বর ও সময় মিলিয়ে নিন, তারপর যাচাই চিহ্ন দিন।"
          : "সব প্রতিষ্ঠান যাচাই করা আছে।"}
      </p>
      <Button variant="outline" render={<Link href="/verification" />}>
        যাচাই শুরু করুন
      </Button>
    </section>
  )
}
