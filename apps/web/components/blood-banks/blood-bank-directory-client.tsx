"use client"

import type {
  PublicFacilityListItem,
  PaginationMeta,
  UpazilaItem,
} from "@arogdisha/contracts"
import { EmptyState } from "@/components/shared/empty-state"
import { BloodBankDirectoryCard } from "@/components/blood-banks/blood-bank-directory-card"
import { BloodBankDirectoryIntro } from "@/components/blood-banks/blood-bank-directory-intro"
import { BloodBankSourceSection } from "@/components/blood-banks/blood-bank-source-section"
import { Button } from "@arogdisha/ui/components/ui/button"
import { FilterSidebar } from "@/components/shared/filter-sidebar"
import { DirectoryPagination } from "@/components/shared/directory-pagination"
import { useDirectoryFilters } from "@/hooks/use-directory-filters"
import type { RouteQuery } from "@/lib/route-query"

export function BloodBankDirectoryResults({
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
  const filters = useDirectoryFilters("/blood-banks", query, upazilas)
  return (
    <div className="bg-background">
      <BloodBankDirectoryIntro
        searchQuery={filters.searchQuery}
        selectedArea={filters.selectedArea}
        areaOptions={filters.areaOptions}
        onSearchQueryChange={filters.setSearchQuery}
        onAreaChange={filters.setSelectedArea}
        onSearchSubmit={() => filters.apply()}
      />

      <section
        aria-labelledby="blood-bank-list-heading"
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
              id="blood-bank-list-heading"
              className="text-xl font-bold leading-tight text-primary sm:text-3xl"
            >
              প্রতিষ্ঠানের তালিকা
            </h2>

            {items.length > 0 ? (
              <div className="space-y-4">
                {items.map((item) => (
                  <BloodBankDirectoryCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <EmptyState
                illustration="spot-search"
                title="কোনো ব্লাড ব্যাংক পাওয়া যায়নি"
                description="নামের বানান বা উপজেলা বদলে আবার দেখুন।"
              >
                <Button type="button" variant="outline" onClick={filters.reset}>
                  ফিল্টার রিসেট করুন
                </Button>
              </EmptyState>
            )}

            <DirectoryPagination
              pathname="/blood-banks"
              meta={meta}
              query={query}
            />
          </div>
        </div>
      </section>

      <BloodBankSourceSection
        sourceLabel={
          Array.from(
            new Set(items.map((item) => item.source).filter(Boolean)),
          ).join(" · ") || "উৎস প্রকাশিত হয়নি"
        }
      />
    </div>
  )
}
