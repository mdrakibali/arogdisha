"use client"

import { cn } from "cn"
import { PageBanner } from "@/components/shared/page-banner"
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
    <PageBanner
      headingId="test-price-heading"
      title={`${test.shortName ?? test.name} পরীক্ষার মূল্য তুলনা`}
      description={`${test.name} — একই ধরনের পরীক্ষার প্রকাশিত ফি তুলনা করুন।`}
      breadcrumbs={[
        { label: "হোম", href: "/" },
        { label: "পরীক্ষার মূল্য", href: "/test-prices" },
        { label: test.shortName ?? test.name },
      ]}
      illustration="banner-tests"
      compact
    >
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
    </PageBanner>
  )
}
