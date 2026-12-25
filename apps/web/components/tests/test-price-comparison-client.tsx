"use client"

import type {
  MedicalTestCatalogItem,
  PaginationMeta,
  TestPriceComparisonRow,
  UpazilaItem,
} from "@arogdisha/contracts"

import { GovernmentRatePanel } from "@/components/tests/government-rate-panel"
import { TestPriceIntro } from "@/components/tests/test-price-intro"
import { TestPriceTable } from "@/components/tests/test-price-table"
import { DirectoryPagination } from "@/components/shared/directory-pagination"
import { useDirectoryFilters } from "@/hooks/use-directory-filters"
import type { RouteQuery } from "@/lib/route-query"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"

export function TestPriceComparison({
  test,
  result,
  pathname,
  query,
  upazilas,
}: {
  test: MedicalTestCatalogItem
  result: { data: TestPriceComparisonRow[]; meta: PaginationMeta }
  pathname: string
  query: RouteQuery
  upazilas: UpazilaItem[]
}) {
  const filters = useDirectoryFilters(pathname, query, upazilas)
  function reset() {
    filters.apply({ upazila: "", published: "", facilityId: "" })
  }
  return (
    <div className="bg-background">
      <TestPriceIntro test={test} />
      <GovernmentRatePanel test={test} />
      <div className="container max-w-7xl pt-6 [&>*]:sm:max-w-xs">
        <FormSelect
          id="comparison-area"
          name="upazila"
          label="উপজেলা"
          value={filters.selectedArea}
          options={filters.areaOptions}
          onValueChange={(upazila) => filters.apply({ upazila })}
        />
      </div>
      <TestPriceTable rows={result.data} onResetFilters={reset} />
      <div className="container pb-10">
        <DirectoryPagination
          pathname={pathname}
          query={query}
          meta={result.meta}
        />
      </div>
    </div>
  )
}
