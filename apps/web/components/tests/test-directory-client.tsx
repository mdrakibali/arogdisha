"use client"

import type {
  MedicalTestCatalogItem,
  PaginationMeta,
  UpazilaItem,
} from "@arogdisha/contracts"
import { cn } from "cn"

import { EmptyState } from "@/components/shared/empty-state"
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
  { value: "", label: "সব পরীক্ষা" },
  { value: "blood", label: "রক্ত পরীক্ষা" },
  { value: "imaging", label: "ইমেজিং পরীক্ষা" },
  { value: "other", label: "অন্যান্য পরীক্ষা" },
] as const

const sortOptions = [
  { value: "name:asc", label: "নাম (ক–হ)" },
  { value: "name:desc", label: "নাম (হ–ক)" },
  { value: "category:asc", label: "ধরন (ক–হ)" },
  { value: "category:desc", label: "ধরন (হ–ক)" },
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
  const activeCategory = filters.value("category")
  const sortKey = `${filters.value("sort") || "name"}:${filters.value("order") || "asc"}`
  const categories = categoryOptions
    .slice(1)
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

      <section
        aria-labelledby="tests-catalogue-heading"
        className="py-6 sm:py-10"
      >
        <div className="container space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2
              id="tests-catalogue-heading"
              className="text-xl font-bold leading-tight text-primary sm:text-2xl"
            >
              পরীক্ষাসমূহ
            </h2>

            <Select
              name="sort"
              items={sortOptions}
              value={sortKey}
              onValueChange={(next) => {
                if (!next) return
                const [sort, order] = next.split(":")
                filters.apply({ sort, order })
              }}
            >
              <SelectTrigger
                id="tests-sort"
                aria-label="তালিকা সাজানোর ধরন"
                className="min-h-10 w-full cursor-pointer rounded-lg bg-background sm:w-44"
              >
                <SelectValue>
                  {sortOptions.find((option) => option.value === sortKey)
                    ?.label ?? "নাম (ক–হ)"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {sortOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          <div
            role="group"
            aria-label="পরীক্ষার ধরন"
            className="flex flex-wrap items-center gap-2 py-0.5"
          >
            {categoryOptions.map((option) => {
              const active = activeCategory === option.value
              return (
                <button
                  key={option.value || "all"}
                  type="button"
                  aria-pressed={active}
                  onClick={() => filters.apply({ category: option.value })}
                  className={cn(
                    "min-h-9 shrink-0 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors",
                    active
                      ? "border-action bg-accent text-primary"
                      : "border-border bg-background text-muted-foreground hover:border-action/40 hover:text-primary",
                  )}
                >
                  {option.label}
                </button>
              )
            })}
          </div>

          {categories.length > 0 ? (
            <div className="space-y-5">
              <p className="rounded-xl bg-accent px-4 py-3 text-base text-foreground">
                সরকারি রেট মানে ২০১০ সালে মন্ত্রণালয়ের ঠিক করা সরকারি হাসপাতালের
                ফি। কাউন্টারে এখনকার রেট মিলিয়ে নিন। ক্লিনিকের প্রকাশিত দাম দেখতে
                পরীক্ষার নামে চাপুন।
              </p>
              {categories.map((category) => (
                <TestCategoryCard
                  key={category.id}
                  category={category}
                  selectedArea={filters.selectedArea}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              illustration="spot-search"
              title="এই নামে কোনো পরীক্ষা পাওয়া যায়নি"
              description="ডাক্তারের কাগজে লেখা ইংরেজি নামটি লিখে দেখুন, যেমন CBC বা X-ray।"
            >
              <Button type="button" variant="outline" onClick={filters.reset}>
                ফিল্টার রিসেট করুন
              </Button>
            </EmptyState>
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
