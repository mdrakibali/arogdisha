"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { cn } from "cn"

import { DirectorySearch } from "@/components/shared/directory-search"
import {
  SEARCH_AREA_OPTIONS,
  SEARCH_CATEGORY_TABS,
} from "@/mocks/search.mock"
import type {
  GlobalSearchCategoryId,
  GlobalSearchResultItem,
} from "@/types/search.type"
import { Button } from "@arogdisha/ui/components/ui/button"

type GlobalSearchClientProps = {
  readonly items: readonly GlobalSearchResultItem[]
  readonly initialQuery?: string
  readonly initialArea?: string
}

export function GlobalSearchClient({
  items,
  initialQuery = "",
  initialArea = "all",
}: GlobalSearchClientProps) {
  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery)
  const [selectedArea, setSelectedArea] = useState(initialArea || "all")
  const [activeCategory, setActiveCategory] =
    useState<GlobalSearchCategoryId>("all")

  const activeQuery = (searchQuery || submittedQuery).trim().toLowerCase()

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (activeCategory !== "all" && item.categoryId !== activeCategory) {
        return false
      }
      if (
        selectedArea !== "all" &&
        item.areaKey !== "all" &&
        item.areaKey !== selectedArea
      ) {
        return false
      }
      if (
        activeQuery &&
        !`${item.title} ${item.subtitle} ${item.keywords.join(" ")}`
          .toLowerCase()
          .includes(activeQuery)
      ) {
        return false
      }
      return true
    })
  }, [activeCategory, activeQuery, items, selectedArea])

  function handleReset() {
    setSearchQuery("")
    setSubmittedQuery("")
    setSelectedArea("all")
    setActiveCategory("all")
  }

  return (
    <div className="bg-background">
      <DirectorySearch
        headingId="global-search-heading"
        breadcrumb="অনুসন্ধান"
        title="স্বাস্থ্যসেবা অনুসন্ধান"
        description="হাসপাতাল, ডাক্তার, পরীক্ষা ও অন্যান্য সেবা এক জায়গায় খুঁজুন।"
        searchLabel="হাসপাতাল, ডাক্তার বা পরীক্ষার নাম লিখুন"
        searchQuery={searchQuery}
        selectedArea={selectedArea}
        areaOptions={SEARCH_AREA_OPTIONS}
        onSearchQueryChange={(value) => {
          setSearchQuery(value)
          if (!value.trim()) setSubmittedQuery("")
        }}
        onAreaChange={setSelectedArea}
        onSearchSubmit={() => setSubmittedQuery(searchQuery)}
        showContributeButton={false}
      />

      <section aria-labelledby="search-results-heading" className="py-10">
        <div className="container space-y-6">
          <div
            role="tablist"
            aria-label="সেবার ধরন অনুযায়ী ফিল্টার"
            className="flex flex-wrap items-center gap-3"
          >
            {SEARCH_CATEGORY_TABS.map((tab) => {
              const isSelected = activeCategory === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveCategory(tab.id)}
                  className={cn(
                    "min-h-9 min-w-[110px] cursor-pointer rounded-md px-3 py-1.5 text-center text-[15px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring sm:min-w-[136px]",
                    isSelected
                      ? "bg-accent text-primary"
                      : "bg-background text-primary hover:bg-muted",
                  )}
                >
                  {tab.label}
                </button>
              )
            })}
          </div>

          <div className="space-y-1.5">
            <h2
              id="search-results-heading"
              className="text-2xl font-bold leading-tight text-primary sm:text-[32px]"
            >
              অনুসন্ধানের ফলাফল
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              ফলাফল সেবার ধরন অনুযায়ী দেখুন।
            </p>
          </div>

          {filteredItems.length > 0 ? (
            <div className="space-y-4">
              {filteredItems.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1.5">
                    <h3 className="text-xl font-semibold text-primary sm:text-[25px]">
                      {item.title}
                    </h3>
                    <p className="text-base text-muted-foreground sm:text-lg">
                      {item.subtitle}
                    </p>
                  </div>

                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full shrink-0 text-base font-semibold text-primary sm:w-[180px] sm:text-lg"
                    render={<Link href={item.href} />}
                  >
                    বিস্তারিত দেখুন
                  </Button>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-muted/50 p-8 text-center">
              <p className="text-lg font-medium text-foreground">
                কোনো ফলাফল পাওয়া যায়নি।
              </p>
              <p className="mt-1 text-base text-muted-foreground">
                অন্য কোনো নাম (যেমন: হাসপাতাল, ডাক্তার, CBC, ব্লাড ব্যাংক) দিয়ে
                খুঁজুন অথবা ফিল্টার রিসেট করুন।
              </p>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handleReset}
                className="mt-4 text-primary"
              >
                ফিল্টার রিসেট করুন
              </Button>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

