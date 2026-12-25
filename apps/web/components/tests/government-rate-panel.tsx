import type { MedicalTestCatalogItem } from "@arogdisha/contracts"

import { externalHttpUrl, feeLabel } from "@/lib/public-display"

/** The national rate is a yardstick, never a facility's own price. */
export function GovernmentRatePanel({
  test,
}: {
  test: MedicalTestCatalogItem
}) {
  if (test.governmentRateBdt === null) return null
  const source = externalHttpUrl(test.governmentRateSourceUrl)
  return (
    <section
      aria-labelledby="government-rate-heading"
      className="container pt-6"
    >
      <div className="flex flex-col gap-4 rounded-2xl border border-action/30 bg-accent/60 p-5 sm:flex-row sm:items-center sm:gap-8 sm:p-6">
        <div className="shrink-0">
          <h2
            id="government-rate-heading"
            className="text-base font-semibold text-primary"
          >
            সরকারি হাসপাতালের রেট
          </h2>
          <p className="text-4xl font-bold text-primary sm:text-5xl">
            {feeLabel(test.governmentRateBdt)}
          </p>
        </div>
        <div className="space-y-1 text-base text-foreground">
          <p>
            এটি সারা দেশের সরকারি হাসপাতালের জন্য ২০১০ সালে ঠিক করা রেট, কোনো
            ক্লিনিকের দাম নয়। ক্লিনিকে দাম বেশি হবে; কত বেশি তা মিলিয়ে দেখতে
            পারেন।
          </p>
          <p className="text-muted-foreground">
            এই পরীক্ষা হাসপাতালে এখন হয় কি না আর বর্তমান রেট কত, কাউন্টারে জেনে
            নিন।
            {source ? (
              <>
                {" "}
                <a
                  href={source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-action underline"
                >
                  মন্ত্রণালয়ের তালিকা দেখুন
                </a>
              </>
            ) : null}
          </p>
        </div>
      </div>
    </section>
  )
}
