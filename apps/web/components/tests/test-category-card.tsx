import Link from "next/link"

import type { MedicalTestCatalogItem } from "@arogdisha/contracts"
import { Button } from "@arogdisha/ui/components/ui/button"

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
      className="rounded-xl border border-border bg-card p-5"
    >
      <h3
        id={headingId}
        className="pb-3 text-xl font-bold leading-snug text-primary sm:text-2xl"
      >
        {category.title}
      </h3>

      <ul className="divide-y divide-border border-t border-border">
        {category.tests.map((test) => (
          <li
            key={test.id}
            className="flex flex-col gap-3 py-3 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between sm:px-2.5"
          >
            <span className="text-lg font-medium leading-snug text-foreground sm:text-xl">
              {test.name}
            </span>
            <Button
              variant="outline"
              size="lg"
              className="w-full text-sm font-semibold text-primary sm:w-[188px] sm:text-base"
              render={<Link href={buildCompareHref(test.slug, selectedArea)} />}
            >
              মূল্য তুলনা
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}
