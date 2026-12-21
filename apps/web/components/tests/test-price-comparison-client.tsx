"use client"

import { useState } from "react"
import type {
  MedicalTestCatalogItem,
  PaginationMeta,
  TestPriceComparisonRow,
  UpazilaItem,
} from "@arogdisha/contracts"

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
  const [preferredArea, setPreferredArea] = useState(() =>
    filters.selectedArea === "all"
      ? (upazilas[0]?.slug ?? "all")
      : filters.selectedArea,
  )
  const areaFilterActive = filters.selectedArea !== "all"
  const publishedOnly = filters.value("published") === "yes"
  const area = upazilas.find((option) => option.slug === preferredArea)
  function reset() {
    filters.apply({ upazila: "", published: "", facilityId: "" })
  }
  return (
    <div className="bg-background">
      <TestPriceIntro
        test={test}
        selectedAreaLabel={area?.name ?? "সব উপজেলা"}
        areaFilterActive={areaFilterActive}
        publishedOnly={publishedOnly}
        onToggleAreaFilter={() =>
          filters.apply({ upazila: areaFilterActive ? "" : preferredArea })
        }
        onTogglePublishedOnly={() =>
          filters.apply({ published: publishedOnly ? "" : "yes" })
        }
        onResetFilters={reset}
      />
      <div className="container flex flex-wrap gap-3 pt-6">
        <FormSelect
          id="comparison-area"
          name="upazila"
          label="উপজেলা"
          value={filters.selectedArea}
          options={filters.areaOptions}
          onValueChange={(upazila) => {
            setPreferredArea(upazila)
            filters.apply({ upazila })
          }}
        />
        <FormSelect
          id="comparison-sort"
          name="sort"
          label="সাজান"
          value={filters.value("sort")}
          options={[
            { value: "price", label: "মূল্য" },
            { value: "facility", label: "প্রতিষ্ঠান" },
          ]}
          onValueChange={(sort) => filters.apply({ sort })}
        />
        <FormSelect
          id="comparison-order"
          name="order"
          label="ক্রম"
          value={filters.value("order")}
          options={[
            { value: "asc", label: "ঊর্ধ্বক্রম" },
            { value: "desc", label: "নিম্নক্রম" },
          ]}
          onValueChange={(order) => filters.apply({ order })}
        />
      </div>
      <TestPriceTable
        rows={
          publishedOnly
            ? result.data.filter((row) => row.priceBdt !== null)
            : result.data
        }
        testSlug={test.slug}
        testName={test.shortName ?? test.name}
        onResetFilters={reset}
      />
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
