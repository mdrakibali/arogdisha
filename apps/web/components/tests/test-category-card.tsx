import Link from "next/link"

import type { MedicalTestCategoryGroup } from "@/types/test.type"
import { Button } from "@arogdisha/ui/components/ui/button"

type TestCategoryCardProps = {
  readonly category: MedicalTestCategoryGroup
  readonly selectedArea: string
}

function buildCompareHref(testSlug: string, selectedArea: string): string {
  if (selectedArea && selectedArea !== "all") {
    const params = new URLSearchParams({ area: selectedArea })
    return `/test-prices/${testSlug}?${params.toString()}`
  }
  return `/test-prices/${testSlug}`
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

      <ul>
        {category.tests.map((test) => (
          <li
            key={test.id}
            className="flex flex-col gap-3 border-t border-border py-3 sm:flex-row sm:items-center sm:justify-between sm:px-2.5"
          >
            <span className="text-lg font-medium leading-snug text-foreground sm:text-xl">
              {test.name}
            </span>
            <Button
              variant="outline"
              size="lg"
              className="w-full text-base font-semibold text-primary sm:w-[188px] sm:text-lg"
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
