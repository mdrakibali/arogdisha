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
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@arogdisha/ui/components/ui/select"

const categoryOptions = [
  { value: "blood", label: "রক্ত পরীক্ষা" },
  { value: "imaging", label: "ইমেজিং পরীক্ষা" },
  { value: "other", label: "অন্যান্য পরীক্ষা" },
] as const

function InlineFilterSelect({
  id,
  name,
  ariaLabel,
  value,
  options,
  onValueChange,
}: {
  id: string
  name: string
  ariaLabel: string
  value: string
  options: readonly { value: string; label: string }[]
  onValueChange: (value: string) => void
}) {
  return (
    <Select
      name={name}
      items={options}
      value={value}
      onValueChange={(next) => onValueChange(next ?? "")}
    >
      <SelectTrigger
        id={id}
        aria-label={ariaLabel}
        className="min-h-11 w-full cursor-pointer bg-background"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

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

            <div className="grid gap-3 sm:grid-cols-3 lg:min-w-[460px]">
              <InlineFilterSelect
                id="tests-category"
                name="category"
                ariaLabel="পরীক্ষার ধরন"
                value={filters.value("category")}
                onValueChange={(category) => filters.apply({ category })}
                options={[
                  { value: "", label: "সব পরীক্ষা" },
                  ...categoryOptions,
                ]}
              />
              <InlineFilterSelect
                id="tests-sort"
                name="sort"
                ariaLabel="সাজান"
                value={filters.value("sort") || "name"}
                onValueChange={(sort) => filters.apply({ sort })}
                options={[
                  { value: "name", label: "সাজান: নাম" },
                  { value: "category", label: "সাজান: ধরন" },
                ]}
              />
              <InlineFilterSelect
                id="tests-order"
                name="order"
                ariaLabel="ক্রম"
                value={filters.value("order") || "asc"}
                onValueChange={(order) => filters.apply({ order })}
                options={[
                  { value: "asc", label: "ক্রম: ঊর্ধ্বক্রম" },
                  { value: "desc", label: "ক্রম: নিম্নক্রম" },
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
