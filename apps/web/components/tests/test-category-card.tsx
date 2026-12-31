import Link from "next/link"
import { ChevronRight } from "lucide-react"

import type { MedicalTestCatalogItem } from "@arogdisha/contracts"
import { feeLabel } from "@/lib/public-display"

type TestCategoryCardProps = {
  readonly category: {
    id: string
    title: string
    tests: readonly MedicalTestCatalogItem[]
  }
  readonly selectedArea: string
}

function buildCompareHref(testSlug: string, selectedArea: string): string {
  if (selectedArea && selectedArea !== "all") {
    const params = new URLSearchParams({ upazila: selectedArea })
    return `/test-prices/${encodeURIComponent(testSlug)}?${params.toString()}`
  }
  return `/test-prices/${encodeURIComponent(testSlug)}`
}

export function TestCategoryCard({
  category,
  selectedArea,
}: TestCategoryCardProps) {
  const headingId = `test-category-${category.id}`

  return (
    <section
      aria-labelledby={headingId}
      className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
    >
      <div className="flex items-baseline justify-between gap-3 border-b border-border bg-accent/45 px-5 py-4">
        <h3
          id={headingId}
          className="text-xl font-bold leading-snug text-primary sm:text-2xl"
        >
          {category.title}
        </h3>
        <p className="shrink-0 rounded-full bg-background px-3 py-0.5 text-xs font-semibold text-primary sm:text-sm">
          সরকারি রেট
        </p>
      </div>

      <ul className="divide-y divide-border px-5">
        {category.tests.map((test) => (
          <li key={test.id}>
            <Link
              href={buildCompareHref(test.slug, selectedArea)}
              className="group flex min-h-14 items-center gap-3 py-3 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring sm:gap-5 sm:px-2.5"
            >
              <span className="min-w-0 flex-1 text-base font-medium leading-snug text-foreground group-hover:text-action sm:text-xl">
                {test.name}
              </span>
              <span className="shrink-0 text-right">
                {test.governmentRateBdt === null ? (
                  <span className="text-sm text-muted-foreground">
                    তালিকায় নেই
                  </span>
                ) : (
                  <span className="text-lg font-bold text-primary sm:text-xl">
                    {feeLabel(test.governmentRateBdt)}
                  </span>
                )}
              </span>
              <ChevronRight
                className="size-5 shrink-0 text-action"
                aria-hidden="true"
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
