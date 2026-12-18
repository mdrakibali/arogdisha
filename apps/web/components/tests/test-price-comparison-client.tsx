"use client"

import { useMemo, useState } from "react"

import { TestPriceIntro } from "@/components/tests/test-price-intro"
import { TestPriceTable } from "@/components/tests/test-price-table"
import { TEST_AREA_OPTIONS } from "@/mocks/test.mock"
import type { MedicalTestItem, TestPriceComparisonRow } from "@/types/test.type"

type TestPriceComparisonClientProps = {
  readonly test: MedicalTestItem
  readonly rows: readonly TestPriceComparisonRow[]
  readonly initialArea?: string
}

export function TestPriceComparisonClient({
  test,
  rows,
  initialArea,
}: TestPriceComparisonClientProps) {
  const normalizedInitialArea =
    initialArea && initialArea !== "all" ? initialArea : "sadar"
  const [areaFilterActive, setAreaFilterActive] = useState(
    Boolean(initialArea && initialArea !== "all"),
  )
  const [publishedOnly, setPublishedOnly] = useState(false)

  const selectedAreaLabel =
    TEST_AREA_OPTIONS.find((opt) => opt.value === normalizedInitialArea)
      ?.label ?? "ঠাকুরগাঁও সদর"

  const filteredRows = useMemo(() => {
    return rows.filter((row) => {
      if (areaFilterActive && row.areaKey !== normalizedInitialArea) {
        return false
      }
      if (publishedOnly && row.publishedPrice === null) {
        return false
      }
      return true
    })
  }, [areaFilterActive, normalizedInitialArea, publishedOnly, rows])

  function handleResetFilters() {
    setAreaFilterActive(false)
    setPublishedOnly(false)
  }

  return (
    <div className="bg-background">
      <TestPriceIntro
        test={test}
        selectedAreaLabel={selectedAreaLabel}
        areaFilterActive={areaFilterActive}
        publishedOnly={publishedOnly}
        onToggleAreaFilter={() => setAreaFilterActive((prev) => !prev)}
        onTogglePublishedOnly={() => setPublishedOnly((prev) => !prev)}
        onResetFilters={handleResetFilters}
      />
      <TestPriceTable
        rows={filteredRows}
        testSlug={test.slug}
        testName={test.shortName}
        onResetFilters={handleResetFilters}
      />
    </div>
  )
}
