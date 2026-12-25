"use client"

import type { PaginationMeta, UpazilaItem } from "@arogdisha/contracts"
import type { ReactNode } from "react"
import { EmptyState } from "@/components/shared/empty-state"
import { ClinicDirectoryIntro } from "@/components/clinics/clinic-directory-intro"
import { Button } from "@arogdisha/ui/components/ui/button"
import { FilterSidebar } from "@/components/shared/filter-sidebar"
import { DirectoryPagination } from "@/components/shared/directory-pagination"
import { useDirectoryFilters } from "@/hooks/use-directory-filters"
import type { RouteQuery } from "@/lib/route-query"

export function ClinicDirectoryResults({
  empty,
  meta,
  query,
  upazilas,
  children,
}: {
  empty: boolean
  children: ReactNode
  meta: PaginationMeta
  query: RouteQuery
  upazilas: UpazilaItem[]
}) {
  const filters = useDirectoryFilters("/clinics", query, upazilas)
  return (
    <>
      <ClinicDirectoryIntro
        searchQuery={filters.searchQuery}
        selectedArea={filters.selectedArea}
        areaOptions={filters.areaOptions}
        onSearchQueryChange={filters.setSearchQuery}
        onAreaChange={filters.setSelectedArea}
        onSearchSubmit={() => filters.apply()}
      />

      <section
        aria-labelledby="clinics-list-heading"
        className="bg-background py-9 md:py-10"
      >
        <div className="container grid items-start gap-6 lg:grid-cols-12">
          <FilterSidebar
            ariaLabel="তালিকার ফিল্টার"
            groups={[filters.areaGroup]}
            onApply={() => filters.apply()}
            onReset={filters.reset}
          />

          <div className="flex flex-col gap-4 lg:col-span-9">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2
                id="clinics-list-heading"
                className="text-2xl font-bold text-primary sm:text-[1.75rem]"
              >
                ডায়াগনস্টিক সেন্টারসমূহ
              </h2>
            </div>

            {empty ? (
              <EmptyState
                illustration="spot-search"
                title="কোনো ক্লিনিক বা ডায়াগনস্টিক পাওয়া যায়নি"
                description="নামের বানান বা উপজেলা বদলে আবার দেখুন।"
              >
                <Button type="button" variant="outline" onClick={filters.reset}>
                  ফিল্টার রিসেট করুন
                </Button>
              </EmptyState>
            ) : (
              <div className="flex flex-col gap-4">{children}</div>
            )}

            <DirectoryPagination
              showSinglePage
              pathname="/clinics"
              meta={meta}
              query={query}
            />
          </div>
        </div>
      </section>
    </>
  )
}
