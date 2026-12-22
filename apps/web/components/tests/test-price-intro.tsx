"use client"

import Link from "next/link"
import { cn } from "cn"
import { Button } from "@arogdisha/ui/components/ui/button"

import type { MedicalTestCatalogItem } from "@arogdisha/contracts"

type TestPriceIntroProps = {
  readonly test: MedicalTestCatalogItem
  readonly selectedAreaLabel: string
  readonly areaFilterActive: boolean
  readonly publishedOnly: boolean
  readonly onToggleAreaFilter: () => void
  readonly onTogglePublishedOnly: () => void
  readonly onResetFilters: () => void
}

export function TestPriceIntro({
  test,
  selectedAreaLabel,
  areaFilterActive,
  publishedOnly,
  onToggleAreaFilter,
  onTogglePublishedOnly,
  onResetFilters,
}: TestPriceIntroProps) {
  const allInstitutionsActive = !areaFilterActive && !publishedOnly

  const baseChipClass =
    "min-h-11 w-full cursor-pointer rounded-md border px-3 py-1.5 text-center text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring sm:w-[210px]"

  return (
    <section aria-labelledby="test-price-heading" className="bg-muted py-9">
      <div className="container space-y-3.5">
        <nav
          aria-label="ব্রেডক্রাম্ব"
          className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
        >
          <Link href="/" className="rounded-sm hover:text-primary">
            হোম
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/test-prices" className="rounded-sm hover:text-primary">
            পরীক্ষার মূল্য
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-foreground">{test.shortName ?? test.name}</span>
        </nav>

        <h1
          id="test-price-heading"
          className="text-3xl font-bold leading-tight text-primary sm:text-4xl"
        >
          {test.shortName ?? test.name} পরীক্ষার মূল্য তুলনা
        </h1>
        <p className="text-base text-muted-foreground sm:text-lg">
          {test.name} — একই ধরনের পরীক্ষার প্রকাশিত ফি তুলনা করুন।
        </p>

        <div
          role="group"
          aria-label="মূল্য তুলনার ফিল্টার"
          className="flex flex-wrap items-center gap-3 pt-1"
        >
          <Button
            variant="ghost"
            type="button"
            aria-pressed={areaFilterActive}
            onClick={onToggleAreaFilter}
            className={cn(
              baseChipClass,
              areaFilterActive
                ? "border-action bg-accent text-primary"
                : "border-transparent bg-background text-primary hover:border-border",
            )}
          >
            {selectedAreaLabel}
          </Button>

          <Button
            variant="ghost"
            type="button"
            aria-pressed={publishedOnly}
            onClick={onTogglePublishedOnly}
            className={cn(
              baseChipClass,
              publishedOnly
                ? "border-action bg-accent text-primary"
                : "border-transparent bg-background text-primary hover:border-border",
            )}
          >
            প্রকাশিত মূল্য
          </Button>

          <Button
            variant="ghost"
            type="button"
            aria-pressed={allInstitutionsActive}
            onClick={onResetFilters}
            className={cn(
              baseChipClass,
              "border-transparent bg-background text-primary hover:border-border",
            )}
          >
            সকল প্রতিষ্ঠান
          </Button>
        </div>
      </div>
    </section>
  )
}
