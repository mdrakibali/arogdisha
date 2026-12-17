"use client"

import { useMemo, useState } from "react"

import { DoctorDirectoryIntro } from "@/components/doctors/doctor-directory-intro"
import { DoctorDirectoryResults } from "@/components/doctors/doctor-directory-results"
import { DoctorFilterSidebar } from "@/components/doctors/doctor-filter-sidebar"
import { toggleFilterValue } from "@/lib/filter-utils"
import {
  DOCTOR_AREA_FILTERS,
  DOCTOR_INFO_TYPE_FILTERS,
  DOCTOR_SPECIALTY_FILTERS,
  DOCTOR_UPAZILA_OPTIONS,
} from "@/mocks/doctor.mock"
import type { DoctorDirectoryItem } from "@/types/doctor.type"

interface DoctorDirectoryClientProps {
  readonly doctors: readonly DoctorDirectoryItem[]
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
      if (
        appliedInfoTypes.includes("schedule") &&
        !doctor.hasPublishedSchedule
      ) {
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
              setDraftSpecialties((prev) => toggleFilterValue(prev, id))
            }
            onToggleArea={(id) =>
              setDraftAreas((prev) => toggleFilterValue(prev, id))
            }
            onToggleInfoType={(id) =>
              setDraftInfoTypes((prev) => toggleFilterValue(prev, id))
            }
            onApply={applySidebarFilters}
            onReset={resetAllFilters}
          />

          <DoctorDirectoryResults
            doctors={filteredDoctors}
            sortBy={sortBy}
            onSortByChange={setSortBy}
            onReset={resetAllFilters}
          />
        </div>
      </section>
    </>
  )
}
