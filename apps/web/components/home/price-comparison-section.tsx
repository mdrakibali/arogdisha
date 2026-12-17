import { HOME_DIAGNOSTIC_PRICE_ROWS } from "@/mocks/home.mock"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

export function PriceComparisonSection() {
  return (
    <section
      aria-labelledby="price-comparison-heading"
      className="bg-accent py-12 md:py-16"
    >
      <div className="container grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-4 lg:col-span-5">
          <h2
            id="price-comparison-heading"
            className="text-2xl font-bold leading-snug text-primary sm:text-3xl lg:text-4xl"
          >
            পরীক্ষার খরচ
            <br />
            আগে থেকেই জানুন
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            একই পরীক্ষার প্রকাশিত ফি বিভিন্ন প্রতিষ্ঠানে তুলনা করুন, যাতে যাওয়ার আগে
            সম্ভাব্য খরচ সম্পর্কে ধারণা পান।
          </p>
          <div className="pt-1">
            <LinkButton href="/test-prices" variant="action" size="lg">
              মূল্য তুলনা করুন
            </LinkButton>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-background p-5 lg:col-span-7">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-muted text-sm font-semibold text-primary sm:text-base">
                  <th className="rounded-l-lg px-3 py-2.5">পরীক্ষার নাম</th>
                  <th className="rounded-r-lg px-3 py-2.5 text-right">
                    প্রকাশিত মূল্য
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border text-sm sm:text-base">
                {HOME_DIAGNOSTIC_PRICE_ROWS.map((row) => (
                  <tr key={row.id}>
                    <td
                      lang="en"
                      className="px-3 py-3 font-medium text-foreground"
                    >
                      {row.testName}
                    </td>
                    <td className="px-3 py-3 text-right font-semibold text-action">
                      {row.publishedPriceLabel}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground sm:text-sm">
            প্রকাশিত মূল্য পরিবর্তিত হতে পারে। যাওয়ার আগে প্রতিষ্ঠানে নিশ্চিত করুন।
          </p>
        </div>
      </div>
    </section>
  )
}
