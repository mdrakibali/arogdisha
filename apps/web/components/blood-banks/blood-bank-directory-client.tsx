"use client"

import type {
  PublicFacilityListItem,
  PaginationMeta,
  UpazilaItem,
} from "@arogdisha/contracts"
import { BloodBankDirectoryCard } from "@/components/blood-banks/blood-bank-directory-card"
import { BloodBankDirectoryIntro } from "@/components/blood-banks/blood-bank-directory-intro"
import { BloodBankPhotoFeature } from "@/components/blood-banks/blood-bank-photo-feature"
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

      <BloodBankPhotoFeature />

      <section aria-labelledby="blood-bank-list-heading" className="py-10">
        <div className="container grid items-start gap-6 lg:grid-cols-12">
          <FilterSidebar
            ariaLabel="তালিকার ফিল্টার"
            groups={[filters.areaGroup]}
            onApply={() => filters.apply()}
            onReset={filters.reset}
          />

          <div className="space-y-4 lg:col-span-9">
            <div className="space-y-1.5">
              <h2
                id="blood-bank-list-heading"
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
                  <BloodBankDirectoryCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-muted/50 p-8 text-center">
                <p className="text-lg font-medium text-foreground">
                  কোনো ব্লাড ব্যাংক পাওয়া যায়নি।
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
              aria-labelledby="blood-bank-confirm-heading"
              className="space-y-2.5 rounded-xl border border-border bg-card p-5"
            >
              <h3
                id="blood-bank-confirm-heading"
                className="text-xl font-semibold text-primary sm:text-2xl"
              >
                সরাসরি নিশ্চিত করুন
              </h3>
              <p className="text-base text-muted-foreground sm:text-lg">
                সময়, যোগাযোগ ও সেবার তথ্য পরিবর্তন হতে পারে।
              </p>
            </aside>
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
