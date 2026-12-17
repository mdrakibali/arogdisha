"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { SearchX } from "lucide-react"

import type { FilterGroupConfig } from "@/types/filter.type"
import type { PharmacyProfile } from "@/types/pharmacy.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import { DirectorySearch } from "@/components/shared/directory-search"
import { FilterSidebar } from "@/components/shared/filter-sidebar"
import { PharmacyDirectoryCard } from "@/components/pharmacies/pharmacy-directory-card"

type PharmacyDirectoryClientProps = {
  readonly items: readonly PharmacyProfile[]
}

const AREA_OPTIONS = [
  { id: "sadar", label: "ঠাকুরগাঁও সদর" },
  { id: "pirganj", label: "পীরগঞ্জ" },
  { id: "ranisankail", label: "রাণীশংকৈল" },
  { id: "baliadangi", label: "বালিয়াডাঙ্গী" },
] as const

const PUBLISHED_INFO_OPTIONS = [
  { id: "hours", label: "খোলার সময় প্রকাশিত" },
  { id: "phone", label: "ফোন নম্বর প্রকাশিত" },
] as const

export function PharmacyDirectoryClient({
  items,
}: PharmacyDirectoryClientProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedArea, setSelectedArea] = useState("all")
  const [selectedAreas, setSelectedAreas] = useState<string[]>([])
  const [selectedPublished, setSelectedPublished] = useState<string[]>([])
  const [appliedSearch, setAppliedSearch] = useState("")
  const [appliedAreas, setAppliedAreas] = useState<string[]>([])
  const [appliedPublished, setAppliedPublished] = useState<string[]>([])

  const filteredItems = useMemo(() => {
    const query = appliedSearch.trim().toLowerCase()
    return items.filter((item) => {
      if (query) {
        const matchesQuery =
          item.name.toLowerCase().includes(query) ||
          item.address.toLowerCase().includes(query) ||
          item.areaLabel.toLowerCase().includes(query) ||
          item.licenseNo.toLowerCase().includes(query)
        if (!matchesQuery) return false
      }
      if (selectedArea !== "all" && item.areaKey !== selectedArea) {
        return false
      }
      if (appliedAreas.length > 0 && !appliedAreas.includes(item.areaKey)) {
        return false
      }
      if (appliedPublished.includes("hours") && !item.hasPublishedHours) {
        return false
      }
      if (appliedPublished.includes("phone") && !item.hasPublishedPhone) {
        return false
      }
      return true
    })
  }, [items, appliedSearch, selectedArea, appliedAreas, appliedPublished])

  function resetAll() {
    setSearchQuery("")
    setSelectedArea("all")
    setSelectedAreas([])
    setSelectedPublished([])
    setAppliedSearch("")
    setAppliedAreas([])
    setAppliedPublished([])
  }

  const filterGroups: readonly FilterGroupConfig[] = [
    {
      id: "area",
      title: "এলাকা",
      options: AREA_OPTIONS,
      selectedIds: selectedAreas,
      onToggle: (id: string) =>
        setSelectedAreas((prev) =>
          prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
        ),
    },
    {
      id: "published",
      title: "প্রকাশিত তথ্য",
      options: PUBLISHED_INFO_OPTIONS,
      selectedIds: selectedPublished,
      onToggle: (id: string) =>
        setSelectedPublished((prev) =>
          prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
        ),
    },
  ]

  return (
    <>
      <DirectorySearch
        headingId="pharmacy-directory-heading"
        breadcrumb="ফার্মেসি খুঁজুন"
        title="ফার্মেসি খুঁজুন"
        description="কাছাকাছি ফার্মেসির ঠিকানা ও প্রকাশিত খোলার সময়।"
        searchLabel="প্রতিষ্ঠানের নাম বা এলাকা লিখুন"
        searchQuery={searchQuery}
        selectedArea={selectedArea}
        areaOptions={[
          { value: "all", label: "সব এলাকা" },
          ...AREA_OPTIONS.map((opt) => ({ value: opt.id, label: opt.label })),
        ]}
        onSearchQueryChange={(value) => {
          setSearchQuery(value)
          if (!value.trim()) setAppliedSearch("")
        }}
        onAreaChange={setSelectedArea}
        onSearchSubmit={() => setAppliedSearch(searchQuery)}
        contributeHref="/contribute/pharmacy"
      />

      <section aria-labelledby="pharmacy-list-heading" className="py-10">
        <div className="container grid items-start gap-6 lg:grid-cols-12">
          <FilterSidebar
            ariaLabel="ফার্মেসি ফিল্টার"
            groups={filterGroups}
            onApply={() => {
              setAppliedAreas(selectedAreas)
              setAppliedPublished(selectedPublished)
            }}
            onReset={resetAll}
          />

          <div className="space-y-4 lg:col-span-9">
            <div className="space-y-1.5">
              <h2
                id="pharmacy-list-heading"
                className="text-2xl font-bold leading-tight text-primary sm:text-3xl"
              >
                প্রতিষ্ঠানের তালিকা
              </h2>
              <p className="text-base text-muted-foreground sm:text-lg">
                প্রকাশিত তথ্য যাচাই করে ব্যবহার করুন।
              </p>
            </div>

            {filteredItems.length > 0 ? (
              <div className="space-y-4">
                {filteredItems.map((item) => (
                  <PharmacyDirectoryCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card p-8 text-center">
                <SearchX
                  className="size-9 text-muted-foreground"
                  aria-hidden="true"
                />
                <p className="text-lg font-semibold text-primary">
                  কোনো ফার্মেসি পাওয়া যায়নি
                </p>
                <p className="text-base text-muted-foreground">
                  অনুসন্ধান বা ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।
                </p>
                <Button type="button" variant="outline" onClick={resetAll}>
                  সব ফিল্টার মুছুন
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="pharmacy-notice-heading"
        className="bg-muted py-9"
      >
        <div className="container flex flex-col gap-3 rounded-xl border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2
              id="pharmacy-notice-heading"
              className="text-xl font-bold text-primary sm:text-2xl"
            >
              সরাসরি নিশ্চিত করুন
            </h2>
            <p className="text-base text-muted-foreground">
              সময়, যোগাযোগ ও সেবার তথ্য পরিবর্তন হতে পারে।
            </p>
          </div>
          <Button
            variant="outline"
            size="lg"
            className="shrink-0 text-base font-semibold text-primary"
            render={<Link href="/contribute/pharmacy" />}
          >
            তথ্য সংশোধন করুন
          </Button>
        </div>
      </section>

      <section aria-labelledby="pharmacy-source-heading" className="py-8">
        <div className="container space-y-1.5">
          <h2
            id="pharmacy-source-heading"
            className="text-xl font-semibold text-primary sm:text-2xl"
          >
            তথ্যের উৎস
          </h2>
          <p className="text-base font-medium">
            <Link
              href="https://dgda.gov.bd/"
              target="_blank"
              rel="noreferrer"
              className="text-action underline-offset-4 hover:underline"
            >
              Social Bangla — DGDA তালিকা থেকে সংগৃহীত তৃতীয় পক্ষের তথ্য
            </Link>
          </p>
          <p className="text-sm text-muted-foreground sm:text-base">
            তথ্য সংগ্রহ: ১৬ ডিসেম্বর ২০২৬ · সরাসরি ফোনে বা মাঠপর্যায়ে যাচাই করা
            হয়নি।
          </p>
        </div>
      </section>
    </>
  )
}
