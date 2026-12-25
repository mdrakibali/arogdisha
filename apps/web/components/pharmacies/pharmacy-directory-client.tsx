"use client"

import type {
  PublicFacilityListItem,
  PaginationMeta,
  UpazilaItem,
} from "@arogdisha/contracts"
import { SearchX } from "lucide-react"
import { Button } from "@arogdisha/ui/components/ui/button"
import { DirectorySearch } from "@/components/shared/directory-search"
import { PharmacyDirectoryCard } from "@/components/pharmacies/pharmacy-directory-card"
import { SourceAttributionSection } from "@/components/shared/source-attribution-section"
import { FilterSidebar } from "@/components/shared/filter-sidebar"
import { DirectoryPagination } from "@/components/shared/directory-pagination"
import { useDirectoryFilters } from "@/hooks/use-directory-filters"
import type { RouteQuery } from "@/lib/route-query"

export function PharmacyDirectoryResults({
  items,
  meta,
  query,
  upazilas,
}: {
  items: PublicFacilityListItem[]
  meta: PaginationMeta
  query: RouteQuery
  upazilas: UpazilaItem[]
}) {
  const filters = useDirectoryFilters("/pharmacies", query, upazilas)
  return (
    <>
      <DirectorySearch
        illustration="banner-pharmacy"
        headingId="pharmacy-directory-heading"
        breadcrumb="ফার্মেসি খুঁজুন"
        title="ফার্মেসি খুঁজুন"
        description="কাছাকাছি ফার্মেসির ঠিকানা ও প্রকাশিত খোলার সময়।"
        searchLabel="প্রতিষ্ঠানের নাম বা এলাকা লিখুন"
        searchQuery={filters.searchQuery}
        selectedArea={filters.selectedArea}
        areaOptions={filters.areaOptions}
        onSearchQueryChange={filters.setSearchQuery}
        onAreaChange={filters.setSelectedArea}
        onSearchSubmit={() => filters.apply()}
        contributeHref="/contribute/pharmacy"
      />

      <section
        aria-labelledby="pharmacy-list-heading"
        className="py-6 sm:py-10"
      >
        <div className="container grid items-start gap-5 lg:grid-cols-12 lg:gap-6">
          <FilterSidebar
            ariaLabel="তালিকার ফিল্টার"
            groups={[filters.areaGroup]}
            onApply={() => filters.apply()}
            onReset={filters.reset}
          />

          <div className="min-w-0 space-y-4 lg:col-span-9">
            <h2
              id="pharmacy-list-heading"
              className="text-xl font-bold leading-tight text-primary sm:text-3xl"
            >
              প্রতিষ্ঠানের তালিকা
            </h2>

            {items.length > 0 ? (
              <div className="space-y-4">
                {items.map((item) => (
                  <PharmacyDirectoryCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-8 text-center">
                <SearchX
                  className="size-9 text-muted-foreground"
                  aria-hidden="true"
                />
                <p className="text-lg font-semibold text-primary">
                  কোনো ফার্মেসি পাওয়া যায়নি
                </p>
                <p className="text-base text-muted-foreground">
                  অনুসন্ধান বা ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।
                </p>
                <Button type="button" variant="outline" onClick={filters.reset}>
                  সব ফিল্টার মুছুন
                </Button>
              </div>
            )}
            <DirectoryPagination
              pathname="/pharmacies"
              meta={meta}
              query={query}
            />
          </div>
        </div>
      </section>

      <SourceAttributionSection
        headingId="pharmacy-source-heading"
        sourceLabel={
          Array.from(new Set(items.map((item) => item.source))).join(" · ") ||
          "উৎস প্রকাশিত হয়নি"
        }
        muted={false}
      />
    </>
  )
}
