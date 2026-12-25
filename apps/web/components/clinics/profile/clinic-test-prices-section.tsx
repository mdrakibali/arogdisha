import Link from "next/link"
import { feeLabel, freshnessLabel } from "@/lib/public-display"
import type { ClinicTestPriceItemSchema } from "@arogdisha/contracts"
import type { z } from "zod"
import { EmptyState } from "@/components/shared/empty-state"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

interface ClinicTestPricesSectionProps {
  tests: z.infer<typeof ClinicTestPriceItemSchema>[]
  slug: string
  id?: string
  description?: string
}

export function ClinicTestPricesSection({
  tests,
  slug,
  id = "services",
  description = "পরীক্ষার প্রকাশিত মূল্য বাংলাদেশি টাকায়।",
}: ClinicTestPricesSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby="clinic-test-prices-heading"
      className="scroll-mt-24 bg-background py-9 md:py-12"
    >
      <div className="container flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2
            id="clinic-test-prices-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            পরীক্ষা ও প্রকাশিত মূল্য
          </h2>
          <p className="text-base text-muted-foreground">{description}</p>
        </div>

        {!tests.length ? (
          <EmptyState
            title="পরীক্ষার মূল্য এখনো প্রকাশিত হয়নি"
            description="মূল্যতালিকা জানা থাকলে রসিদ বা তালিকার ছবিসহ পাঠান। যাচাইয়ের পর প্রকাশ করা হবে।"
          >
            <LinkButton href="/contribute" variant="outline" size="lg">
              মূল্যের তথ্য দিন
            </LinkButton>
          </EmptyState>
        ) : null}
        <div className="space-y-3 md:hidden">
          {tests.map((test) => (
            <article
              key={test.id}
              className="space-y-1.5 rounded-xl border border-border bg-card p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-semibold text-primary">
                  <Link
                    href={`/corrections?type=test_price&slug=${encodeURIComponent(slug)}&item=${encodeURIComponent(test.id)}`}
                    className="text-action underline"
                  >
                    {test.testName}
                  </Link>
                  {test.method ? ` (${test.method})` : ""}
                </h3>
                <span className="shrink-0 text-sm font-bold text-action">
                  {feeLabel(test.priceBdt)}
                  {test.unit ? ` / ${test.unit}` : ""}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                {[
                  test.sourceName,
                  freshnessLabel(test.lastVerifiedAt, test.isStale),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </article>
          ))}
        </div>

        <div
          className={
            tests.length
              ? "hidden overflow-x-auto rounded-xl border border-border md:block"
              : "hidden"
          }
        >
          <table className="w-full table-fixed border-collapse text-left">
            <caption className="sr-only">
              পরীক্ষার নাম, প্রকাশিত মূল্য এবং উৎস
            </caption>
            <thead className="bg-muted text-sm font-semibold text-primary sm:text-base">
              <tr>
                <th scope="col" className="w-[42%] px-3 py-3 sm:px-4">
                  পরীক্ষা
                </th>
                <th scope="col" className="w-[28%] px-3 py-3 sm:px-4">
                  প্রকাশিত মূল্য
                </th>
                <th scope="col" className="w-[30%] px-3 py-3 sm:px-4">
                  উৎস ও যাচাই
                </th>
              </tr>
            </thead>
            <tbody>
              {tests.map((test) => (
                <tr key={test.id} className="border-t border-border">
                  <th
                    scope="row"
                    className="break-words px-3 py-3 text-sm font-medium text-foreground sm:px-4 sm:text-base"
                  >
                    <Link
                      href={`/corrections?type=test_price&slug=${encodeURIComponent(slug)}&item=${encodeURIComponent(test.id)}`}
                      className="text-action underline"
                    >
                      {test.testName}
                    </Link>
                    {test.method ? ` (${test.method})` : ""}
                  </th>
                  <td className="break-words px-3 py-3 text-sm text-muted-foreground sm:px-4 sm:text-base">
                    {feeLabel(test.priceBdt)}
                    {test.unit ? ` / ${test.unit}` : ""}
                  </td>
                  <td className="break-words px-3 py-3 text-sm text-muted-foreground sm:px-4 sm:text-base">
                    {[
                      test.sourceName,
                      freshnessLabel(test.lastVerifiedAt, test.isStale),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-sm text-muted-foreground sm:text-base">
          যাওয়ার আগে সংশ্লিষ্ট প্রতিষ্ঠানে ফি নিশ্চিত করুন।
        </p>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/test-prices" variant="outline" size="lg">
            অন্য প্রতিষ্ঠানের সঙ্গে তুলনা
          </LinkButton>
        </div>
      </div>
    </section>
  )
}
