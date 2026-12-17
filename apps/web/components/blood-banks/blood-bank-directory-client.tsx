"use client"

import { useMemo, useState } from "react"

import { BloodBankDirectoryCard } from "@/components/blood-banks/blood-bank-directory-card"
import { BloodBankDirectoryIntro } from "@/components/blood-banks/blood-bank-directory-intro"
import { BloodBankFilterSidebar } from "@/components/blood-banks/blood-bank-filter-sidebar"
import { BloodBankPhotoFeature } from "@/components/blood-banks/blood-bank-photo-feature"
import { BloodBankSourceSection } from "@/components/blood-banks/blood-bank-source-section"
import { toggleFilterValue } from "@/lib/filter-utils"
import {
  BLOOD_BANK_AREA_FILTERS,
  BLOOD_BANK_AREA_OPTIONS,
  BLOOD_BANK_TYPE_FILTERS,
} from "@/mocks/blood-bank.mock"
import type { BloodBankDirectoryItem } from "@/types/blood-bank.type"
import { Button } from "@arogdisha/ui/components/ui/button"

type BloodBankDirectoryClientProps = {
  readonly items: readonly BloodBankDirectoryItem[]
}

export function BloodBankDirectoryClient({
  items,
}: BloodBankDirectoryClientProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [submittedQuery, setSubmittedQuery] = useState("")
  const [selectedArea, setSelectedArea] = useState("all")
  const [draftAreas, setDraftAreas] = useState<string[]>([])
  const [draftTypes, setDraftTypes] = useState<string[]>([])
  const [appliedAreas, setAppliedAreas] = useState<string[]>([])
  const [appliedTypes, setAppliedTypes] = useState<string[]>([])

  function applySidebarFilters() {
    setAppliedAreas(draftAreas)
    setAppliedTypes(draftTypes)
  }

  function resetFilters() {
    setSearchQuery("")
    setSubmittedQuery("")
    setSelectedArea("all")
    setDraftAreas([])
    setDraftTypes([])
    setAppliedAreas([])
    setAppliedTypes([])
  }

  const activeQuery = (searchQuery || submittedQuery).trim().toLowerCase()

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (
        activeQuery &&
        !`${item.name} ${item.area} ${item.dghsCode}`
          .toLowerCase()
          .includes(activeQuery)
      ) {
        return false
      }
      if (selectedArea !== "all" && item.areaKey !== selectedArea) {
        return false
      }
      if (
        appliedAreas.length > 0 &&
        !appliedAreas.some((area) =>
          area === "other-upazila"
            ? item.areaKey !== "sadar"
            : item.areaKey === area,
        )
      ) {
        return false
      }
      if (
        appliedTypes.length > 0 &&
        !appliedTypes.includes(item.facilityType)
      ) {
        return false
      }
      return true
    })
  }, [activeQuery, appliedAreas, appliedTypes, items, selectedArea])

  return (
    <div className="bg-background">
      <BloodBankDirectoryIntro
        searchQuery={searchQuery}
        selectedArea={selectedArea}
        areaOptions={BLOOD_BANK_AREA_OPTIONS}
        onSearchQueryChange={(value) => {
          setSearchQuery(value)
          if (!value.trim()) setSubmittedQuery("")
        }}
        onAreaChange={setSelectedArea}
        onSearchSubmit={() => setSubmittedQuery(searchQuery)}
      />

      <BloodBankPhotoFeature />

      <section aria-labelledby="blood-bank-list-heading" className="py-10">
        <div className="container grid items-start gap-6 lg:grid-cols-12">
          <BloodBankFilterSidebar
            areaOptions={BLOOD_BANK_AREA_FILTERS}
            typeOptions={BLOOD_BANK_TYPE_FILTERS}
            selectedAreas={draftAreas}
            selectedTypes={draftTypes}
            onToggleArea={(id) =>
              setDraftAreas((prev) => toggleFilterValue(prev, id))
            }
            onToggleType={(id) =>
              setDraftTypes((prev) => toggleFilterValue(prev, id))
            }
            onApply={applySidebarFilters}
            onReset={resetFilters}
          />

          <div className="space-y-4 lg:col-span-9">
            <div className="space-y-1.5">
              <h2
                id="blood-bank-list-heading"
                className="text-2xl font-bold leading-tight text-primary sm:text-[32px]"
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
                  onClick={resetFilters}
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
          </div>
        </div>
      </section>

      <BloodBankSourceSection />
    </div>
  )
}

