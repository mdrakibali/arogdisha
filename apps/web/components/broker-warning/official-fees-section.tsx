import type { HospitalDetail, HospitalFeeItem } from "@arogdisha/contracts"

import { feeLabel } from "@/lib/public-display"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

/** Only published fees are listed, so nobody is told a wrong amount. */
export function OfficialFeesSection({
  hospital,
  fees,
}: {
  hospital: Pick<HospitalDetail, "name" | "slug">
  fees: readonly HospitalFeeItem[]
}) {
  const sources = [...new Set(fees.map((fee) => fee.sourceName))].filter(
    Boolean,
  )
  return (
    <section aria-labelledby="official-fees-heading" className="py-9 md:py-12">
      <div className="container space-y-5">
        <div className="space-y-1.5">
          <h2
            id="official-fees-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            সরকারি ফি আসলে কত
          </h2>
          <p className="text-base text-muted-foreground sm:text-lg">
            {hospital.name}-এর প্রকাশিত তালিকা। এর বেশি চাইলে রসিদ চান।
          </p>
        </div>
        <dl className="grid gap-x-8 border-t border-border sm:grid-cols-2">
          {fees.map((fee) => (
            <div
              key={fee.id}
              className="flex items-baseline justify-between gap-4 border-b border-border py-3.5"
            >
              <dt className="text-base text-foreground sm:text-lg">
                {fee.serviceName}
              </dt>
              <dd className="shrink-0 text-xl font-bold text-primary">
                {feeLabel(fee.feeBdt)}
              </dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">
            উৎস: {sources.join(" · ") || "প্রকাশিত হয়নি"}। ফি বদলাতে পারে,
            কাউন্টারের তালিকা দেখে নিন।
          </p>
          <LinkButton href="/test-prices" variant="outline" size="lg">
            পরীক্ষার সরকারি রেট দেখুন
          </LinkButton>
        </div>
      </div>
    </section>
  )
}
