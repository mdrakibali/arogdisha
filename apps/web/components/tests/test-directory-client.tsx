"use client"

import { useMemo, useState } from "react"

import { TestCategoryCard } from "@/components/tests/test-category-card"
import { TestDirectoryIntro } from "@/components/tests/test-directory-intro"
import { TEST_AREA_OPTIONS } from "@/mocks/test.mock"
import type { MedicalTestCategoryGroup } from "@/types/test.type"
import { Button } from "@arogdisha/ui/components/ui/button"

type TestDirectoryClientProps = {
  readonly categories: readonly MedicalTestCategoryGroup[]
}

export function TestDirectoryClient({ categories }: TestDirectoryClientProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [submittedQuery, setSubmittedQuery] = useState("")
  const [selectedArea, setSelectedArea] = useState("all")

  const activeQuery = (searchQuery || submittedQuery).trim().toLowerCase()

  const filteredCategories = useMemo(() => {
    if (!activeQuery) return categories

    return categories
      .map((category) => {
        const categoryMatches = category.title
          .toLowerCase()
          .includes(activeQuery)
        const matchingTests = categoryMatches
          ? category.tests
          : category.tests.filter((test) =>
              `${test.name} ${test.keywords.join(" ")}`
                .toLowerCase()
                .includes(activeQuery),
            )

        return {
          ...category,
          tests: matchingTests,
        }
      })
      .filter((category) => category.tests.length > 0)
  }, [activeQuery, categories])

  function handleReset() {
    setSearchQuery("")
    setSubmittedQuery("")
    setSelectedArea("all")
  }

  return (
    <div className="bg-background">
      <TestDirectoryIntro
        searchQuery={searchQuery}
        selectedArea={selectedArea}
        areaOptions={TEST_AREA_OPTIONS}
        onSearchQueryChange={(value) => {
          setSearchQuery(value)
          if (!value.trim()) setSubmittedQuery("")
        }}
        onAreaChange={setSelectedArea}
        onSearchSubmit={() => setSubmittedQuery(searchQuery)}
      />

      <section aria-labelledby="tests-catalogue-heading" className="py-10">
        <div className="container space-y-6">
          <div className="space-y-1.5">
            <h2
              id="tests-catalogue-heading"
              className="text-2xl font-bold leading-tight text-primary sm:text-[32px]"
            >
              পরীক্ষাসমূহ
            </h2>
            <p className="text-base text-muted-foreground sm:text-lg">
              পরীক্ষার ধরন অনুযায়ী তালিকা।
            </p>
          </div>

          {filteredCategories.length > 0 ? (
            <div className="space-y-6">
              {filteredCategories.map((category) => (
                <TestCategoryCard
                  key={category.id}
                  category={category}
                  selectedArea={selectedArea}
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
