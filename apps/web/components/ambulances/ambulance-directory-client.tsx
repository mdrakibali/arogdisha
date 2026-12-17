"use client"

import { useMemo, useState } from "react"

import { AmbulanceDirectoryCard } from "@/components/ambulances/ambulance-directory-card"
import { AmbulanceDirectoryIntro } from "@/components/ambulances/ambulance-directory-intro"
import { AmbulanceFilterSidebar } from "@/components/ambulances/ambulance-filter-sidebar"
import { AmbulanceSourceSection } from "@/components/ambulances/ambulance-source-section"
import { toggleFilterValue } from "@/lib/filter-utils"
import {
  AMBULANCE_AREA_FILTERS,
  AMBULANCE_AREA_OPTIONS,
  AMBULANCE_INFO_FILTERS,
} from "@/mocks/ambulance.mock"
import type { AmbulanceDetailProfile } from "@/types/ambulance.type"
import { Button } from "@arogdisha/ui/components/ui/button"

type AmbulanceDirectoryClientProps = {
  readonly items: readonly AmbulanceDetailProfile[]
}

export function AmbulanceDirectoryClient({
  items,
}: AmbulanceDirectoryClientProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [submittedQuery, setSubmittedQuery] = useState("")
  const [selectedArea, setSelectedArea] = useState("all")
  const [draftAreas, setDraftAreas] = useState<string[]>([])
  const [draftInfo, setDraftInfo] = useState<string[]>([])
  const [appliedAreas, setAppliedAreas] = useState<string[]>([])
  const [appliedInfo, setAppliedInfo] = useState<string[]>([])

  function applySidebarFilters() {
    setAppliedAreas(draftAreas)
    setAppliedInfo(draftInfo)
  }

  function resetFilters() {
    setSearchQuery("")
    setSubmittedQuery("")
    setSelectedArea("all")
    setDraftAreas([])
    setDraftInfo([])
    setAppliedAreas([])
    setAppliedInfo([])
  }

  const activeQuery = (searchQuery || submittedQuery).trim().toLowerCase()

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (
        activeQuery &&
        !`${item.name} ${item.area} ${item.contactSummary}`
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
      if (appliedInfo.includes("contact") && !item.hasContact) {
        return false
      }
      if (appliedInfo.includes("fare") && !item.hasFare) {
        return false
      }
      if (appliedInfo.includes("vehicle-type") && !item.hasVehicleType) {
        return false
      }
      return true
    })
  }, [activeQuery, appliedAreas, appliedInfo, items, selectedArea])

  return (
    <div className="bg-background">
      <AmbulanceDirectoryIntro
        searchQuery={searchQuery}
        selectedArea={selectedArea}
        areaOptions={AMBULANCE_AREA_OPTIONS}
        onSearchQueryChange={(value) => {
          setSearchQuery(value)
          if (!value.trim()) setSubmittedQuery("")
        }}
        onAreaChange={setSelectedArea}
        onSearchSubmit={() => setSubmittedQuery(searchQuery)}
      />

      <section aria-labelledby="ambulance-list-heading" className="py-10">
        <div className="container grid items-start gap-6 lg:grid-cols-12">
          <AmbulanceFilterSidebar
            areaOptions={AMBULANCE_AREA_FILTERS}
            infoOptions={AMBULANCE_INFO_FILTERS}
            selectedAreas={draftAreas}
            selectedInfo={draftInfo}
            onToggleArea={(id) =>
              setDraftAreas((prev) => toggleFilterValue(prev, id))
            }
            onToggleInfo={(id) =>
              setDraftInfo((prev) => toggleFilterValue(prev, id))
            }
            onApply={applySidebarFilters}
            onReset={resetFilters}
          />

          <div className="space-y-4 lg:col-span-9">
            <div className="space-y-1.5">
              <h2
                id="ambulance-list-heading"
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
                  <AmbulanceDirectoryCard key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-border bg-muted/50 p-8 text-center">
                <p className="text-lg font-medium text-foreground">
                  কোনো অ্যাম্বুলেন্স সেবা পাওয়া যায়নি।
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
              aria-labelledby="ambulance-confirm-heading"
              className="space-y-2.5 rounded-xl border border-border bg-card p-5"
            >
              <h3
                id="ambulance-confirm-heading"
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

      <AmbulanceSourceSection />
    </div>
  )
}

