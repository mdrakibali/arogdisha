"use client"

import type {
  AmbulanceSummary,
  PaginationMeta,
  UpazilaItem,
} from "@arogdisha/contracts"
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

      <section aria-labelledby="ambulance-list-heading" className="py-10">
        <div className="container grid items-start gap-6 lg:grid-cols-12">
          <FilterSidebar
            ariaLabel="তালিকার ফিল্টার"
            groups={[filters.areaGroup]}
            onApply={() => filters.apply()}
            onReset={filters.reset}
            extraFields={
              <>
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
                    { value: "asc", label: "ঊর্ধ্বক্রম" },
                    { value: "desc", label: "নিম্নক্রম" },
                  ]}
                />
              </>
            }
          />

          <div className="space-y-4 lg:col-span-9">
            <div className="space-y-1.5">
              <h2
                id="ambulance-list-heading"
                className="text-2xl font-bold leading-tight text-primary sm:text-3xl"
              >
                প্রতিষ্ঠানের তালিকা
              </h2>
              <p className="text-base text-muted-foreground sm:text-lg">
                প্রকাশিত তথ্য যাচাই করে ব্যবহার করুন।
              </p>
            </div>

            {items.length > 0 ? (
              <div className="space-y-4">
                {items.map((item) => (
                  <AmbulanceDirectoryCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-muted/50 p-8 text-center">
                <p className="text-lg font-medium text-foreground">
                  কোনো অ্যাম্বুলেন্স সেবা পাওয়া যায়নি।
                </p>
                <p className="mt-1 text-base text-muted-foreground">
                  অনুগ্রহ করে অনুসন্ধান বা ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={filters.reset}
                  className="mt-4 text-primary"
                >
                  ফিল্টার রিসেট করুন
                </Button>
              </div>
            )}

            <aside
              aria-labelledby="ambulance-confirm-heading"
              className="space-y-2.5 rounded-xl border border-border bg-card p-5"
            >
              <h3
                id="ambulance-confirm-heading"
                className="text-xl font-semibold text-primary sm:text-2xl"
              >
                সরাসরি নিশ্চিত করুন
              </h3>
              <p className="text-base text-muted-foreground sm:text-lg">
                সময়, যোগাযোগ ও সেবার তথ্য পরিবর্তন হতে পারে।
              </p>
            </aside>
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
