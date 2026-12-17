"use client"

import { useMemo, useState } from "react"

import { ClinicDirectoryCard } from "@/components/clinics/clinic-directory-card"
import { ClinicDirectoryIntro } from "@/components/clinics/clinic-directory-intro"
import { ClinicFilterSidebar } from "@/components/clinics/clinic-filter-sidebar"
import {
  CLINIC_AREA_FILTERS,
  CLINIC_AREA_OPTIONS,
  CLINIC_CATEGORY_FILTERS,
  CLINIC_INFO_FILTERS,
  CLINIC_SORT_OPTIONS,
} from "@/mocks/clinic.mock"
import type { ClinicDirectoryItem } from "@/types/clinic.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@arogdisha/ui/components/ui/select"

interface ClinicDirectoryClientProps {
  readonly clinics: readonly ClinicDirectoryItem[]
}

function toggleStringItem(list: readonly string[], id: string): string[] {
  return list.includes(id) ? list.filter((item) => item !== id) : [...list, id]
}

export function ClinicDirectoryClient({ clinics }: ClinicDirectoryClientProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedArea, setSelectedArea] = useState("all")
  const [draftCategories, setDraftCategories] = useState<string[]>([])
  const [draftAreas, setDraftAreas] = useState<string[]>([])
  const [draftInfo, setDraftInfo] = useState<string[]>([])
  const [appliedCategories, setAppliedCategories] = useState<string[]>([])
  const [appliedAreas, setAppliedAreas] = useState<string[]>([])
  const [appliedInfo, setAppliedInfo] = useState<string[]>([])
  const [sortBy, setSortBy] = useState<"name" | "area">("name")

  function applySidebarFilters() {
    setAppliedCategories(draftCategories)
    setAppliedAreas(draftAreas)
    setAppliedInfo(draftInfo)
  }

  function resetFilters() {
    setSearchQuery("")
    setSelectedArea("all")
    setDraftCategories([])
    setDraftAreas([])
    setDraftInfo([])
    setAppliedCategories([])
    setAppliedAreas([])
    setAppliedInfo([])
  }

  const filteredClinics = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const matched = clinics.filter((clinic) => {
      if (
        query &&
        !`${clinic.name} ${clinic.area} ${clinic.dghsCode ?? ""}`
          .toLowerCase()
          .includes(query)
      ) {
        return false
      }
      if (selectedArea !== "all" && clinic.areaKey !== selectedArea) {
        return false
      }
      if (appliedAreas.length > 0 && !appliedAreas.includes(clinic.areaKey)) {
        return false
      }
      if (
        appliedCategories.length > 0 &&
        !appliedCategories.some((category) =>
          clinic.serviceKeys.includes(category),
        )
      ) {
        return false
      }
      if (
        appliedInfo.includes("published-price") &&
        !clinic.hasPublishedPrice
      ) {
        return false
      }
      if (appliedInfo.includes("verified") && !clinic.isVerified) {
        return false
      }
      return true
    })

    return [...matched].sort((a, b) =>
      sortBy === "area"
        ? a.area.localeCompare(b.area, "bn")
        : a.name.localeCompare(b.name, "bn"),
    )
  }, [
    appliedCategories,
    appliedAreas,
    appliedInfo,
    clinics,
    searchQuery,
    selectedArea,
    sortBy,
  ])

  return (
    <>
      <ClinicDirectoryIntro
        searchQuery={searchQuery}
        selectedArea={selectedArea}
        areaOptions={CLINIC_AREA_OPTIONS}
        onSearchQueryChange={setSearchQuery}
        onAreaChange={setSelectedArea}
        onSearchSubmit={applySidebarFilters}
      />

      <section
        aria-labelledby="clinics-list-heading"
        className="bg-background py-9 md:py-10"
      >
        <div className="container grid items-start gap-6 lg:grid-cols-12">
          <ClinicFilterSidebar
            categoryOptions={CLINIC_CATEGORY_FILTERS}
            areaOptions={CLINIC_AREA_FILTERS}
            infoOptions={CLINIC_INFO_FILTERS}
            selectedCategories={draftCategories}
            selectedAreas={draftAreas}
            selectedInfo={draftInfo}
            onToggleCategory={(id) =>
              setDraftCategories((prev) => toggleStringItem(prev, id))
            }
            onToggleArea={(id) =>
              setDraftAreas((prev) => toggleStringItem(prev, id))
            }
            onToggleInfo={(id) =>
              setDraftInfo((prev) => toggleStringItem(prev, id))
            }
            onApply={applySidebarFilters}
            onReset={resetFilters}
          />

          <div className="flex flex-col gap-4 lg:col-span-9">
            <p
              role="note"
              className="rounded-lg border border-border bg-muted px-4 py-3 text-sm text-muted-foreground sm:text-base"
            >
              তালিকার নাম, ছবি, এলাকা ও সেবার তথ্য কেবল নকশার উদাহরণ; এগুলো বাস্তব
              প্রতিষ্ঠান বা যাচাইকৃত সেবার তথ্য নয়।
            </p>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2
                id="clinics-list-heading"
                className="text-2xl font-bold text-primary sm:text-[1.75rem]"
              >
                ডায়াগনস্টিক সেন্টারসমূহ
              </h2>
              <Select
                value={sortBy}
                onValueChange={(value) => {
                  if (value === "name" || value === "area") setSortBy(value)
                }}
              >
                <SelectTrigger
                  aria-label="তালিকা সাজানোর ধরন"
                  className="h-11 min-w-44 rounded-lg border-border bg-background px-4 text-base font-semibold text-primary"
                >
                  <SelectValue>
                    {CLINIC_SORT_OPTIONS.find(
                      (option) => option.value === sortBy,
                    )?.label ?? "নাম অনুযায়ী"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {CLINIC_SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {filteredClinics.length === 0 ? (
              <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-muted p-6 text-center">
                <p className="text-lg font-semibold text-primary">
                  নির্বাচিত ফিল্টার অনুযায়ী কোনো প্রতিষ্ঠান পাওয়া যায়নি।
                </p>
                <Button type="button" variant="outline" onClick={resetFilters}>
                  ফিল্টার রিসেট করুন
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {filteredClinics.map((clinic) => (
                  <ClinicDirectoryCard key={clinic.id} clinic={clinic} />
                ))}
              </div>
            )}

            <div className="space-y-1.5 rounded-xl border border-border bg-background p-5">
              <h3 className="text-xl font-semibold text-primary">তথ্য যাচাই</h3>
              <p className="text-sm text-muted-foreground sm:text-base">
                সেবা ও মূল্য সরাসরি প্রতিষ্ঠান থেকে নিশ্চিত করুন।
              </p>
            </div>

            <nav
              aria-label="পৃষ্ঠা নেভিগেশন"
              className="flex items-center justify-center gap-2.5"
            >
              <Button variant="outline" size="lg" disabled>
                পূর্ববর্তী
              </Button>
              <Button
                variant="action"
                size="lg"
                className="w-14"
                aria-current="page"
              >
                ১
              </Button>
              <Button variant="outline" size="lg" disabled>
                পরবর্তী
              </Button>
            </nav>
          </div>
        </div>
      </section>
    </>
  )
}
