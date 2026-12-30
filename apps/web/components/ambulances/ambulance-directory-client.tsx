"use client"

import type {
  AmbulanceSummary,
  PaginationMeta,
  UpazilaItem,
} from "@arogdisha/contracts"
import { EmptyState } from "@/components/shared/empty-state"
import { AmbulanceDirectoryCard } from "@/components/ambulances/ambulance-directory-card"
import { AmbulanceDirectoryIntro } from "@/components/ambulances/ambulance-directory-intro"
import { AmbulanceSourceSection } from "@/components/ambulances/ambulance-source-section"
import { Button } from "@arogdisha/ui/components/ui/button"
import { FilterSidebar } from "@/components/shared/filter-sidebar"
import { DirectoryPagination } from "@/components/shared/directory-pagination"
import { useDirectoryFilters } from "@/hooks/use-directory-filters"
import type { RouteQuery } from "@/lib/route-query"
import { FormInput } from "@arogdisha/ui/components/common/form-input"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"

export function AmbulanceDirectoryResults({
  items,
  meta,
  query,
  upazilas,
}: {
  items: AmbulanceSummary[]
  meta: PaginationMeta
  query: RouteQuery
  upazilas: UpazilaItem[]
}) {
  const filters = useDirectoryFilters("/ambulances", query, upazilas)
  return (
    <div className="bg-background">
      <AmbulanceDirectoryIntro
        searchQuery={filters.searchQuery}
        selectedArea={filters.selectedArea}
        areaOptions={filters.areaOptions}
        onSearchQueryChange={filters.setSearchQuery}
        onAreaChange={filters.setSelectedArea}
        onSearchSubmit={() => filters.apply()}
      />

      <section
        aria-labelledby="ambulance-list-heading"
        className="py-6 sm:py-10"
      >
        <div className="container grid items-start gap-5 lg:grid-cols-12 lg:gap-6">
          <FilterSidebar
            ariaLabel="তালিকার ফিল্টার"
            groups={[filters.areaGroup]}
            onApply={() => filters.apply()}
            onReset={filters.reset}
            extraFields={
              <div className="space-y-3">
                <FormInput
                  label="গাড়ির ধরন"
                  value={filters.value("vehicleType")}
                  onChange={(event) =>
                    filters.setFilter("vehicleType", event.target.value)
                  }
                  maxLength={60}
                />
                <FormInput
                  label="সেবার এলাকা"
                  value={filters.value("coverageArea")}
                  onChange={(event) =>
                    filters.setFilter("coverageArea", event.target.value)
                  }
                  maxLength={120}
                />
                <FormSelect
                  id="ambulance-sort"
                  name="sort"
                  label="সাজান"
                  value={filters.value("sort")}
                  onValueChange={(value) => filters.setFilter("sort", value)}
                  options={[
                    { value: "", label: "সাধারণ ক্রম" },
                    { value: "name", label: "নাম" },
                    { value: "fare", label: "ভাড়া" },
                    { value: "verified", label: "যাচাই" },
                  ]}
                />
                <FormSelect
                  id="ambulance-order"
                  name="order"
                  label="ক্রম"
                  value={filters.value("order")}
                  onValueChange={(value) => filters.setFilter("order", value)}
                  options={[
                    { value: "", label: "সাধারণ ক্রম" },
                    { value: "asc", label: "কম থেকে বেশি" },
                    { value: "desc", label: "বেশি থেকে কম" },
                  ]}
                />
              </div>
            }
          />

          <div className="min-w-0 space-y-4 lg:col-span-9">
            <h2
              id="ambulance-list-heading"
              className="text-xl font-bold leading-tight text-primary sm:text-3xl"
            >
              প্রতিষ্ঠানের তালিকা
            </h2>

            {items.length > 0 ? (
              <div className="space-y-4">
                {items.map((item) => (
                  <AmbulanceDirectoryCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <EmptyState
                illustration="spot-search"
                title="কোনো অ্যাম্বুলেন্স পাওয়া যায়নি"
                description="জরুরি হলে এখনই ৯৯৯ নম্বরে কল করুন।"
              >
                <Button type="button" variant="outline" onClick={filters.reset}>
                  ফিল্টার রিসেট করুন
                </Button>
              </EmptyState>
            )}

            <DirectoryPagination
              pathname="/ambulances"
              meta={meta}
              query={query}
            />
          </div>
        </div>
      </section>

      <AmbulanceSourceSection
        sourceLabel={
          Array.from(
            new Set(items.map((item) => item.sourceName).filter(Boolean)),
          ).join(" · ") || "উৎস প্রকাশিত হয়নি"
        }
      />
    </div>
  )
}
