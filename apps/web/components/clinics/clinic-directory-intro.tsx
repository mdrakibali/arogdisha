"use client"

import { DirectorySearch } from "@/components/shared/directory-search"
import type { ClinicAreaOption } from "@/types/clinic.type"

type ClinicDirectoryIntroProps = {
  readonly searchQuery: string
  readonly selectedArea: string
  readonly areaOptions: readonly ClinicAreaOption[]
  readonly onSearchQueryChange: (value: string) => void
  readonly onAreaChange: (value: string) => void
  readonly onSearchSubmit: () => void
}

export function ClinicDirectoryIntro({
  searchQuery,
  selectedArea,
  areaOptions,
  onSearchQueryChange,
  onAreaChange,
  onSearchSubmit,
}: ClinicDirectoryIntroProps) {
  return (
    <DirectorySearch
      illustration="banner-tests"
      headingId="clinics-directory-heading"
      breadcrumb="ক্লিনিক ও ডায়াগনস্টিক"
      title="ক্লিনিক ও ডায়াগনস্টিক খুঁজুন"
      description="পরীক্ষার তালিকা, ডায়াগনস্টিক ও ক্লিনিকের সেবা সম্পর্কে জেনে নিন।"
      searchLabel="ক্লিনিক বা ডায়াগনস্টিকের নাম লিখুন"
      searchQuery={searchQuery}
      selectedArea={selectedArea}
      areaOptions={areaOptions}
      onSearchQueryChange={onSearchQueryChange}
      onAreaChange={onAreaChange}
      onSearchSubmit={onSearchSubmit}
      contributeHref="/contribute/clinic"
    />
  )
}
