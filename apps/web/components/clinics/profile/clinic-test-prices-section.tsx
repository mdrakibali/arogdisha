import type { ClinicTestPrice } from "@/types/clinic.type"
import { LinkButton } from "@arogdisha/ui/components/ui/button"

interface ClinicTestPricesSectionProps {
  readonly tests: readonly ClinicTestPrice[]
  readonly isDemo: boolean
}

export function ClinicTestPricesSection({
  tests,
  isDemo,
}: ClinicTestPricesSectionProps) {
  return (
    <section
      id="services"
      aria-labelledby="clinic-test-prices-heading"
      className="scroll-mt-24 bg-background py-9 md:py-12"
    >
      <div className="container flex flex-col gap-5">
        <div className="flex flex-col gap-1">
          <h2
            id="clinic-test-prices-heading"
            className="text-2xl font-bold text-primary sm:text-3xl"
          >
            {isDemo ? "সেবা, পরীক্ষা ও ডেমো মূল্য" : "সেবা, পরীক্ষা ও প্রকাশিত মূল্য"}
          </h2>
          <p className="text-base text-muted-foreground">
            {isDemo
              ? "নমুনা পরীক্ষার মূল্য বাংলাদেশি টাকায়।"
              : "যাচাইকৃত মূল্য ও পরীক্ষার পদ্ধতি এখানে দেখানো হবে।"}
          </p>
          <p className="text-sm text-muted-foreground">
            পরীক্ষাগুলোও কেবল নকশার উদাহরণ; প্রতিষ্ঠানের সেবার তালিকা নয়।
          </p>
        </div>

        <div className="space-y-3 md:hidden">
          {tests.map((test) => (
            <article
              key={test.testName}
              className="space-y-1.5 rounded-xl border border-border bg-card p-4"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-semibold text-primary">
                  {test.testName}
                  {test.method ? ` (${test.method})` : ""}
                </h3>
                <span className="shrink-0 text-sm font-bold text-action">
                  {test.priceBdt === null || test.unit === null
                    ? "তথ্য পাওয়া যায়নি"
                    : `৳${test.priceBdt} / ${test.unit}`}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                উৎস ও যাচাই:{" "}
                {isDemo
                  ? "ডেমো তথ্য"
                  : test.source && test.lastVerifiedAt
                    ? `${test.source} · ${test.lastVerifiedAt}`
                    : "তথ্য পাওয়া যায়নি"}
              </p>
            </article>
          ))}
        </div>

        <div className="hidden overflow-x-auto rounded-xl border border-border md:block">
          <table className="w-full table-fixed border-collapse text-left">
            <caption className="sr-only">
              পরীক্ষার নাম, প্রকাশিত মূল্য এবং যাচাইয়ের তথ্য
            </caption>
            <thead className="bg-muted text-sm font-semibold text-primary sm:text-base">
              <tr>
                <th scope="col" className="w-[42%] px-3 py-3 sm:px-4">
                  পরীক্ষা
                </th>
                <th scope="col" className="w-[28%] px-3 py-3 sm:px-4">
                  {isDemo ? "ডেমো মূল্য" : "প্রকাশিত মূল্য"}
                </th>
                <th scope="col" className="w-[30%] px-3 py-3 sm:px-4">
                  উৎস ও যাচাই
                </th>
              </tr>
            </thead>
            <tbody>
              {tests.map((test) => (
                <tr key={test.testName} className="border-t border-border">
                  <th
                    scope="row"
                    className="break-words px-3 py-3 text-sm font-medium text-foreground sm:px-4 sm:text-base"
                  >
                    {test.testName}
                    {test.method ? ` (${test.method})` : ""}
                  </th>
                  <td className="break-words px-3 py-3 text-sm text-muted-foreground sm:px-4 sm:text-base">
                    {test.priceBdt === null || test.unit === null
                      ? "তথ্য পাওয়া যায়নি"
                      : `৳${test.priceBdt} / ${test.unit}`}
                  </td>
                  <td className="break-words px-3 py-3 text-sm text-muted-foreground sm:px-4 sm:text-base">
                    {isDemo
                      ? "ডেমো তথ্য"
                      : test.source && test.lastVerifiedAt
                        ? `${test.source} · ${test.lastVerifiedAt}`
                        : "তথ্য পাওয়া যায়নি"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-sm text-muted-foreground sm:text-base">
          {isDemo
            ? "এই মূল্যগুলো নকশা পরীক্ষার জন্য; বাস্তব ফি হিসেবে ব্যবহার করবেন না।"
            : "মূল্য পাওয়া না গেলে সেটিকে শূন্য ধরা হয় না। সেবা ও মূল্য সরাসরি নিশ্চিত করুন।"}
        </p>
        <div className="flex flex-wrap gap-3">
          <LinkButton href="/clinics" variant="outline" size="lg">
            অন্য প্রতিষ্ঠানের তালিকা
          </LinkButton>
        </div>
      </div>
    </section>
  )
}
