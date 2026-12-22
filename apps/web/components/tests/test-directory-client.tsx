"use client"

import type {
  MedicalTestCatalogItem,
  PaginationMeta,
  UpazilaItem,
} from "@arogdisha/contracts"
import { TestCategoryCard } from "@/components/tests/test-category-card"
import { TestDirectoryIntro } from "@/components/tests/test-directory-intro"
import { DirectoryPagination } from "@/components/shared/directory-pagination"
import { useDirectoryFilters } from "@/hooks/use-directory-filters"
import type { RouteQuery } from "@/lib/route-query"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import { Button } from "@arogdisha/ui/components/ui/button"

const categoryOptions = [
  { value: "blood", label: "রক্ত পরীক্ষা" },
  { value: "imaging", label: "ইমেজিং পরীক্ষা" },
  { value: "other", label: "অন্যান্য পরীক্ষা" },
] as const

export function TestDirectoryResults({
  items,
  meta,
  query,
  upazilas,
}: {
  items: MedicalTestCatalogItem[]
  meta: PaginationMeta
  query: RouteQuery
  upazilas: UpazilaItem[]
}) {
  const filters = useDirectoryFilters("/test-prices", query, upazilas)
  const categories = categoryOptions
    .map(({ value, label }) => ({
      id: value,
      title: label,
      tests: items.filter((test) => test.category === value),
    }))
    .filter((category) => category.tests.length)
  return (
    <div className="bg-background">
      <TestDirectoryIntro
        searchQuery={filters.searchQuery}
        selectedArea={filters.selectedArea}
        areaOptions={filters.areaOptions}
        onSearchQueryChange={filters.setSearchQuery}
        onAreaChange={filters.setSelectedArea}
        onSearchSubmit={() => filters.apply()}
      />

      <section aria-labelledby="tests-catalogue-heading" className="py-10">
        <div className="container space-y-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-1.5">
              <h2
                id="tests-catalogue-heading"
                className="text-2xl font-bold leading-tight text-primary sm:text-3xl"
              >
                পরীক্ষাসমূহ
              </h2>
              <p className="text-base text-muted-foreground sm:text-lg">
                পরীক্ষার ধরন অনুযায়ী তালিকা।
              </p>
            </div>

            <div className="grid gap-3 rounded-xl border border-border bg-muted/40 p-3 sm:grid-cols-3 lg:min-w-[520px]">
              <FormSelect
                id="tests-category"
                name="category"
                label="পরীক্ষার ধরন"
                value={filters.value("category")}
                onValueChange={(category) => filters.apply({ category })}
                options={[
                  { value: "", label: "সব পরীক্ষা" },
                  ...categoryOptions,
                ]}
              />
              <FormSelect
                id="tests-sort"
                name="sort"
                label="সাজান"
                value={filters.value("sort") || "name"}
                onValueChange={(sort) => filters.apply({ sort })}
                options={[
                  { value: "name", label: "নাম" },
                  { value: "category", label: "ধরন" },
                ]}
              />
              <FormSelect
                id="tests-order"
                name="order"
                label="ক্রম"
                value={filters.value("order") || "asc"}
                onValueChange={(order) => filters.apply({ order })}
                options={[
                  { value: "asc", label: "ঊর্ধ্বক্রম" },
                  { value: "desc", label: "নিম্নক্রম" },
                ]}
              />
            </div>
          </div>
          {categories.length > 0 ? (
            <div className="space-y-6">
              {categories.map((category) => (
                <TestCategoryCard
                  key={category.id}
                  category={category}
                  selectedArea={filters.selectedArea}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-muted/50 p-8 text-center">
              <p className="text-lg font-medium text-foreground">
                কোনো পরীক্ষার নাম পাওয়া যায়নি।
              </p>
              <p className="mt-1 text-base text-muted-foreground">
                অনুগ্রহ করে অন্য নাম দিয়ে খুঁজুন অথবা ফিল্টার রিসেট করুন।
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
          <DirectoryPagination
            pathname="/test-prices"
            query={query}
            meta={meta}
          />
        </div>
      </section>
    </div>
  )
}
