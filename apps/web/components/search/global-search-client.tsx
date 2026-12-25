"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import type { SearchResultItem, UpazilaItem } from "@arogdisha/contracts"
import Link from "next/link"

import { DirectorySearch } from "@/components/shared/directory-search"
import { SEARCH_CATEGORIES } from "@/constants/search.constant"
import { searchResultHref } from "@/lib/search-result-href"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@arogdisha/ui/components/ui/tabs"

type GlobalSearchClientProps = {
  items: SearchResultItem[]
  initialQuery: string
  initialArea: string
  activeCategory: (typeof SEARCH_CATEGORIES)[number]["id"]
  upazilas: UpazilaItem[]
}

export function GlobalSearchClient({
  items,
  initialQuery,
  initialArea,
  activeCategory,
  upazilas,
}: GlobalSearchClientProps) {
  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [selectedArea, setSelectedArea] = useState(initialArea)
  const [pending, startTransition] = useTransition()
  const router = useRouter()

  function navigate(query: string, area: string, type: string) {
    const params = new URLSearchParams()
    if (query.trim()) params.set("q", query.trim().slice(0, 100))
    if (area !== "all") params.set("area", area)
    if (type !== "all") params.set("type", type)
    const search = params.toString()
    startTransition(() => router.push(search ? `/search?${search}` : "/search"))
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
        areaOptions={[
          { value: "all", label: "উপজেলা: সব" },
          ...upazilas.map((item) => ({ value: item.slug, label: item.name })),
        ]}
        onSearchQueryChange={setSearchQuery}
        onAreaChange={setSelectedArea}
        onSearchSubmit={() =>
          navigate(searchQuery, selectedArea, activeCategory)
        }
        showContributeButton={false}
      />

      <section
        aria-labelledby="search-results-heading"
        aria-busy={pending}
        className="py-6 sm:py-10"
      >
        <div className="container space-y-5 sm:space-y-6">
          <Tabs
            value={activeCategory}
            onValueChange={(value) =>
              navigate(searchQuery, selectedArea, value)
            }
          >
            <TabsList
              aria-label="সেবার ধরন অনুযায়ী ফিল্টার"
              className="-mx-4 flex h-auto flex-nowrap gap-2 overflow-x-auto bg-transparent px-4 pb-1 sm:mx-0 sm:flex-wrap sm:gap-1.5 sm:px-0 sm:pb-0"
            >
              {SEARCH_CATEGORIES.map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="min-h-10 shrink-0 rounded-full border border-border px-4 text-sm whitespace-nowrap data-[state=active]:border-action data-[state=active]:bg-accent data-[state=active]:text-primary sm:min-h-11 sm:min-w-[130px] sm:rounded-lg sm:px-3"
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="space-y-1">
            <h2
              id="search-results-heading"
              className="text-xl font-bold leading-tight text-primary sm:text-3xl"
            >
              অনুসন্ধানের ফলাফল
            </h2>
            <p className="text-sm text-muted-foreground sm:text-lg">
              ফলাফল সেবার ধরন অনুযায়ী দেখুন।
            </p>
          </div>

          {items.length > 0 ? (
            <div className="space-y-3 sm:space-y-4">
              {items.map((item) => (
                <article
                  key={`${item.entityType}:${item.id}`}
                  className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:rounded-xl sm:p-5"
                >
                  <div className="min-w-0 space-y-1">
                    <h3 className="text-lg font-semibold text-primary sm:text-2xl">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground sm:text-lg">
                      {item.subtitle}
                    </p>
                  </div>

                  <Button
                    variant="outline"
                    size="lg"
                    className="min-h-11 w-full shrink-0 rounded-xl text-sm font-semibold text-primary sm:w-[180px] sm:rounded-md sm:text-base"
                    render={<Link href={searchResultHref(item)} />}
                  >
                    বিস্তারিত দেখুন
                  </Button>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-muted/50 p-8 text-center">
              <p className="text-lg font-medium text-foreground">
                {initialQuery
                  ? "কোনো ফলাফল পাওয়া যায়নি।"
                  : "খুঁজতে একটি নাম লিখুন।"}
              </p>
              <p className="mt-1 text-base text-muted-foreground">
                অন্য কোনো নাম (যেমন: হাসপাতাল, ডাক্তার, CBC, ব্লাড ব্যাংক) দিয়ে খুঁজুন
                অথবা ফিল্টার রিসেট করুন।
              </p>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => navigate("", "all", "all")}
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
