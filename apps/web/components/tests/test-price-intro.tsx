"use client"

import Link from "next/link"

import type { MedicalTestItem } from "@/types/test.type"

type TestPriceIntroProps = {
  readonly test: MedicalTestItem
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
          <span className="text-foreground">{test.shortName}</span>
        </nav>

        <h1
          id="test-price-heading"
          className="text-3xl font-bold leading-tight text-primary sm:text-[46px]"
        >
          {test.shortName} পরীক্ষার মূল্য তুলনা
        </h1>
        <p className="text-base text-muted-foreground sm:text-xl">
          {test.fullName} — একই ধরনের পরীক্ষার প্রকাশিত ফি তুলনা করুন।
        </p>

        <div
          role="group"
          aria-label="মূল্য তুলনার ফিল্টার"
          className="flex flex-wrap items-center gap-3 pt-1"
        >
          <button
            type="button"
            aria-pressed={areaFilterActive}
            onClick={onToggleAreaFilter}
            className={`min-h-9 w-full cursor-pointer rounded-md border px-3 py-1.5 text-center text-[15px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring sm:w-[210px] ${
              areaFilterActive
                ? "border-action bg-accent text-primary"
                : "border-transparent bg-background text-primary hover:border-border"
            }`}
          >
            {selectedAreaLabel}
          </button>

          <button
            type="button"
            aria-pressed={publishedOnly}
            onClick={onTogglePublishedOnly}
            className={`min-h-9 w-full cursor-pointer rounded-md border px-3 py-1.5 text-center text-[15px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring sm:w-[210px] ${
              publishedOnly
                ? "border-action bg-accent text-primary"
                : "border-transparent bg-background text-primary hover:border-border"
            }`}
          >
            প্রকাশিত মূল্য
          </button>

          <button
            type="button"
            aria-pressed={allInstitutionsActive}
            onClick={onResetFilters}
            className={`min-h-9 w-full cursor-pointer rounded-md border px-3 py-1.5 text-center text-[15px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring sm:w-[210px] ${
              allInstitutionsActive
                ? "border-action bg-accent text-primary"
                : "border-transparent bg-background text-primary hover:border-border"
            }`}
          >
            সকল প্রতিষ্ঠান
          </button>
        </div>
      </div>
    </section>
  )
}
