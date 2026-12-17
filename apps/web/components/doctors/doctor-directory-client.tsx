"use client"

import { useMemo, useState } from "react"

import { DoctorDirectoryCard } from "@/components/doctors/doctor-directory-card"
import { DoctorDirectoryIntro } from "@/components/doctors/doctor-directory-intro"
import { DoctorFilterSidebar } from "@/components/doctors/doctor-filter-sidebar"
import {
  DOCTOR_AREA_FILTERS,
  DOCTOR_INFO_TYPE_FILTERS,
  DOCTOR_SORT_OPTIONS,
  DOCTOR_SPECIALTY_FILTERS,
  DOCTOR_UPAZILA_OPTIONS,
} from "@/mocks/doctor.mock"
import type { DoctorDirectoryItem } from "@/types/doctor.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@arogdisha/ui/components/ui/select"

interface DoctorDirectoryClientProps {
  readonly doctors: readonly DoctorDirectoryItem[]
}

function toggleStringItem(list: readonly string[], id: string): string[] {
  return list.includes(id)
    ? list.filter((item) => item !== id)
    : [...list, id]
}

export function DoctorDirectoryClient({ doctors }: DoctorDirectoryClientProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedUpazila, setSelectedUpazila] = useState("all")
  const [draftSpecialties, setDraftSpecialties] = useState<string[]>([])
  const [draftAreas, setDraftAreas] = useState<string[]>([])
  const [draftInfoTypes, setDraftInfoTypes] = useState<string[]>([])
  const [appliedSpecialties, setAppliedSpecialties] = useState<string[]>([])
  const [appliedAreas, setAppliedAreas] = useState<string[]>([])
  const [appliedInfoTypes, setAppliedInfoTypes] = useState<string[]>([])
  const [sortBy, setSortBy] = useState<"name" | "specialty">("name")

  function applySidebarFilters() {
    setAppliedSpecialties(draftSpecialties)
    setAppliedAreas(draftAreas)
    setAppliedInfoTypes(draftInfoTypes)
  }

  function resetAllFilters() {
    setSearchQuery("")
    setSelectedUpazila("all")
    setDraftSpecialties([])
    setDraftAreas([])
    setDraftInfoTypes([])
    setAppliedSpecialties([])
    setAppliedAreas([])
    setAppliedInfoTypes([])
  }

  const filteredDoctors = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    const matched = doctors.filter((doctor) => {
      if (query) {
        const haystack =
          `${doctor.name} ${doctor.specialty} ${doctor.chamberName} ${doctor.degrees}`.toLowerCase()
        if (!haystack.includes(query)) return false
      }

      if (selectedUpazila !== "all" && doctor.upazilaKey !== selectedUpazila) {
        return false
      }

      if (
        appliedSpecialties.length > 0 &&
        !appliedSpecialties.includes(doctor.specialtyKey)
      ) {
        return false
      }

      if (
        appliedAreas.length > 0 &&
        !appliedAreas.includes(doctor.areaCategory)
      ) {
        return false
      }

      if (appliedInfoTypes.includes("chamber") && !doctor.hasChamberInfo) {
        return false
      }
      if (appliedInfoTypes.includes("schedule") && !doctor.hasPublishedSchedule) {
        return false
      }
      if (appliedInfoTypes.includes("verified") && !doctor.isVerifiedProfile) {
        return false
      }

      return true
    })

    return [...matched].sort((a, b) =>
      sortBy === "specialty"
        ? a.specialty.localeCompare(b.specialty, "bn")
        : a.name.localeCompare(b.name, "bn"),
    )
  }, [
    doctors,
    searchQuery,
    selectedUpazila,
    appliedSpecialties,
    appliedAreas,
    appliedInfoTypes,
    sortBy,
  ])

  return (
    <>
      <DoctorDirectoryIntro
        searchQuery={searchQuery}
        selectedUpazila={selectedUpazila}
        upazilaOptions={DOCTOR_UPAZILA_OPTIONS}
        onSearchQueryChange={setSearchQuery}
        onUpazilaChange={setSelectedUpazila}
        onSearchSubmit={applySidebarFilters}
      />

      <section
        aria-labelledby="doctors-list-heading"
        className="bg-background py-9 md:py-10"
      >
        <div className="container grid items-start gap-6 lg:grid-cols-12">
          <DoctorFilterSidebar
            specialtyOptions={DOCTOR_SPECIALTY_FILTERS}
            areaOptions={DOCTOR_AREA_FILTERS}
            infoTypeOptions={DOCTOR_INFO_TYPE_FILTERS}
            selectedSpecialties={draftSpecialties}
            selectedAreas={draftAreas}
            selectedInfoTypes={draftInfoTypes}
            onToggleSpecialty={(id) =>
              setDraftSpecialties((prev) => toggleStringItem(prev, id))
            }
            onToggleArea={(id) =>
              setDraftAreas((prev) => toggleStringItem(prev, id))
            }
            onToggleInfoType={(id) =>
              setDraftInfoTypes((prev) => toggleStringItem(prev, id))
            }
            onApply={applySidebarFilters}
            onReset={resetAllFilters}
          />

          <div className="space-y-4 lg:col-span-9">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2
                id="doctors-list-heading"
                className="text-2xl font-bold text-primary sm:text-[1.75rem]"
              >
                ডাক্তারদের তালিকা
              </h2>

              <Select
                value={sortBy}
                onValueChange={(value) => {
                  if (value === "name" || value === "specialty") {
                    setSortBy(value)
                  }
                }}
              >
                <SelectTrigger
                  aria-label="তালিকা সাজানোর ধরন"
                  className="h-11 min-w-44 rounded-lg border-border bg-background px-4 text-base font-semibold text-primary"
                >
                  <SelectValue>
                    {DOCTOR_SORT_OPTIONS.find((opt) => opt.value === sortBy)
                      ?.label ?? "নাম অনুযায়ী"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {DOCTOR_SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {filteredDoctors.length === 0 ? (
              <div className="space-y-3 rounded-xl border border-border bg-muted p-6 text-center">
                <p className="text-lg font-semibold text-primary">
                  নির্বাচিত ফিল্টার অনুযায়ী কোনো ডাক্তার পাওয়া যায়নি।
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetAllFilters}
                >
                  ফিল্টার রিসেট করুন
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredDoctors.map((doctor) => (
                  <DoctorDirectoryCard key={doctor.id} doctor={doctor} />
                ))}
              </div>
            )}

            <div className="space-y-1.5 rounded-xl border border-border bg-background p-5">
              <h3 className="text-xl font-semibold text-primary sm:text-2xl">
                তথ্য যাচাই
              </h3>
              <p className="text-sm text-muted-foreground sm:text-base">
                যোগাযোগ ও সেবার প্রাপ্যতা সরাসরি নিশ্চিত করুন।
              </p>
            </div>

            <nav
              aria-label="পৃষ্ঠা নেভিগেশন"
              className="flex items-center justify-center gap-2.5 pt-1"
            >
              <Button variant="outline" size="lg" className="text-primary" disabled>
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
              <Button variant="outline" size="lg" className="text-primary" disabled>
                পরবর্তী
              </Button>
            </nav>
          </div>
        </div>
      </section>
    </>
  )
}
