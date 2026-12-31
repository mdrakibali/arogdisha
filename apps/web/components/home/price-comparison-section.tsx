import type { TestPriceComparisonRow } from "@arogdisha/contracts"
import { LinkButton } from "@/components/shared/link-button"
import { feeLabel } from "@/lib/public-display"

export function PriceComparisonSection({
  rows,
}: {
  rows: TestPriceComparisonRow[]
}) {
  return (
    <section
      data-tour="price-comparison"
      aria-labelledby="price-comparison-heading"
      className="bg-accent py-12 md:py-16"
    >
      <div className="container grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="min-w-0 space-y-4 lg:col-span-5">
          <h2
            id="price-comparison-heading"
            className="text-2xl font-bold leading-snug text-primary sm:text-3xl lg:text-4xl"
          >
            টেস্টের খরচ
            <br />
            আগে থেকেই জানুন
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            একই টেস্টের প্রকাশিত দাম দেখুন, যাতে যাওয়ার আগে সম্ভাব্য খরচ সম্পর্কে ধারণা
            পান।
          </p>
          <div className="pt-1">
            <LinkButton href="/test-prices" variant="action" size="lg">
              দাম তুলনা করুন
            </LinkButton>
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-border bg-background p-4 sm:rounded-2xl sm:p-5 lg:col-span-7">
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-0 border-collapse text-left">
              <thead>
                <tr className="bg-muted text-sm font-semibold text-primary sm:text-base">
                  <th className="rounded-l-lg px-3 py-2.5">টেস্টের নাম</th>
                  <th className="rounded-r-lg px-3 py-2.5 text-right">
                    প্রকাশিত দাম
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm sm:text-base">
                {rows.map((row) => (
                  <tr key={row.id}>
                    <td
                      lang="en"
                      className="px-3 py-3 font-medium text-foreground"
                    >
                      {row.testName}
                      <span className="block text-sm text-muted-foreground">
                        {row.facilityName}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right font-semibold text-action">
                      {feeLabel(row.priceBdt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground sm:text-sm">
            যাওয়ার আগে প্রকাশিত ফি সংশ্লিষ্ট প্রতিষ্ঠানে নিশ্চিত করুন।
          </p>
        </div>
      </div>
    </section>
  )
}
