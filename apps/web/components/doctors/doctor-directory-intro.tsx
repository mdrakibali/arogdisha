"use client"

import { DirectorySearch } from "@/components/shared/directory-search"
import type { DoctorUpazilaOption } from "@/types/doctor.type"

type DoctorDirectoryIntroProps = {
  readonly searchQuery: string
  readonly selectedUpazila: string
  readonly upazilaOptions: readonly DoctorUpazilaOption[]
  readonly onSearchQueryChange: (value: string) => void
  readonly onUpazilaChange: (value: string) => void
  readonly onSearchSubmit: () => void
}

export function DoctorDirectoryIntro({
  searchQuery,
  selectedUpazila,
  upazilaOptions,
  onSearchQueryChange,
  onUpazilaChange,
  onSearchSubmit,
}: DoctorDirectoryIntroProps) {
  return (
    <DirectorySearch
      illustration="banner-doctors"
      headingId="doctors-directory-heading"
      breadcrumb="ডাক্তার"
      title="ডাক্তার খুঁজুন"
      description="বিশেষজ্ঞ বিভাগ, চেম্বার ও প্রকাশিত সময়সূচি অনুযায়ী খুঁজুন।"
      searchLabel="ডাক্তারের নাম, বিশেষজ্ঞ বিভাগ লিখুন"
      searchQuery={searchQuery}
      selectedArea={selectedUpazila}
      areaOptions={upazilaOptions}
      onSearchQueryChange={onSearchQueryChange}
      onAreaChange={onUpazilaChange}
      onSearchSubmit={onSearchSubmit}
      contributeHref="/contribute/doctor"
    />
  )
}
