"use client"

import type { PaginationMeta, UpazilaItem } from "@arogdisha/contracts"
import type { ReactNode } from "react"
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
            <p
              role="note"
              className="rounded-lg border border-border bg-muted px-4 py-3 text-sm text-muted-foreground sm:text-base"
            >
              প্রকাশিত তথ্য ও সর্বশেষ যাচাইয়ের অবস্থা প্রতিষ্ঠানের প্রোফাইলে দেখুন।
            </p>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2
                id="clinics-list-heading"
                className="text-2xl font-bold text-primary sm:text-[1.75rem]"
              >
                ডায়াগনস্টিক সেন্টারসমূহ
              </h2>
            </div>

            {empty ? (
              <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-muted p-6 text-center">
                <p className="text-lg font-semibold text-primary">
                  নির্বাচিত ফিল্টার অনুযায়ী কোনো প্রতিষ্ঠান পাওয়া যায়নি।
                </p>
                <Button type="button" variant="outline" onClick={filters.reset}>
                  ফিল্টার রিসেট করুন
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">{children}</div>
            )}

            <div className="space-y-1.5 rounded-xl border border-border bg-background p-5">
              <h3 className="text-xl font-semibold text-primary">তথ্য যাচাই</h3>
              <p className="text-sm text-muted-foreground sm:text-base">
                সেবা ও মূল্য সরাসরি প্রতিষ্ঠান থেকে নিশ্চিত করুন।
              </p>
            </div>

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
