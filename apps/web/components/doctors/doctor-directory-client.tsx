"use client"

import {
  WEEKDAY_LABEL_BN,
  WeekdaySchema,
  type DoctorSummary,
  type PaginationMeta,
  type SpecialtyItem,
  type UpazilaItem,
} from "@arogdisha/contracts"

import { DoctorDirectoryIntro } from "@/components/doctors/doctor-directory-intro"
import { DoctorDirectoryResults } from "@/components/doctors/doctor-directory-results"
import { FilterSidebar } from "@/components/shared/filter-sidebar"
import { useDirectoryFilters } from "@/hooks/use-directory-filters"
import type { RouteQuery } from "@/lib/route-query"

export function DoctorDirectoryClient({
  items,
  meta,
  query,
  upazilas,
  specialties,
}: {
  items: DoctorSummary[]
  meta: PaginationMeta
  query: RouteQuery
  upazilas: UpazilaItem[]
  specialties: SpecialtyItem[]
}) {
  const filters = useDirectoryFilters("/doctors", query, upazilas)
  return (
    <>
      <DoctorDirectoryIntro
        searchQuery={filters.searchQuery}
        selectedUpazila={filters.selectedArea}
        upazilaOptions={filters.areaOptions}
        onSearchQueryChange={filters.setSearchQuery}
        onUpazilaChange={filters.setSelectedArea}
        onSearchSubmit={() => filters.apply()}
      />
      <section
        aria-labelledby="doctors-list-heading"
        className="bg-background py-9 md:py-10"
      >
        <div className="container grid items-start gap-6 lg:grid-cols-12">
          <FilterSidebar
            ariaLabel="ডাক্তার তালিকার ফিল্টার"
            groups={[
              filters.group(
                "specialty",
                "বিশেষজ্ঞ বিভাগ",
                specialties.map((item) => ({
                  value: item.slug,
                  label: item.name,
                })),
              ),
              filters.areaGroup,
              filters.group(
                "day",
                "প্রকাশিত সময়সূচি",
                WeekdaySchema.options.map((day) => ({
                  value: day,
                  label: WEEKDAY_LABEL_BN[day],
                })),
              ),
            ]}
            onApply={() => filters.apply()}
            onReset={filters.reset}
          />
          <DoctorDirectoryResults
            doctors={items}
            meta={meta}
            query={query}
            sortBy={`${filters.value("sort") || "name"}:${filters.value("order") || "asc"}`}
            onSortByChange={(selection) => {
              const [sort, order] = selection.split(":")
              filters.apply({ sort, order })
            }}
            onReset={filters.reset}
          />
        </div>
      </section>
    </>
  )
}
