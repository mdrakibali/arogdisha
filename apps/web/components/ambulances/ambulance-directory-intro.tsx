"use client"

import { DirectorySearch } from "@/components/shared/directory-search"
import type { AmbulanceAreaOption } from "@/types/ambulance.type"

type AmbulanceDirectoryIntroProps = {
  readonly searchQuery: string
  readonly selectedArea: string
  readonly areaOptions: readonly AmbulanceAreaOption[]
  readonly onSearchQueryChange: (value: string) => void
  readonly onAreaChange: (value: string) => void
  readonly onSearchSubmit: () => void
}

export function AmbulanceDirectoryIntro({
  searchQuery,
  selectedArea,
  areaOptions,
  onSearchQueryChange,
  onAreaChange,
  onSearchSubmit,
}: AmbulanceDirectoryIntroProps) {
  return (
    <DirectorySearch
      illustration="banner-emergency"
      headingId="ambulances-heading"
      breadcrumb="অ্যাম্বুলেন্স খুঁজুন"
      title="অ্যাম্বুলেন্স খুঁজুন"
      description="এলাকার অ্যাম্বুলেন্স সেবার যোগাযোগ ও প্রকাশিত ভাড়া।"
      searchLabel="প্রতিষ্ঠানের নাম বা এলাকা লিখুন"
      searchQuery={searchQuery}
      selectedArea={selectedArea}
      areaOptions={areaOptions}
      onSearchQueryChange={onSearchQueryChange}
      onAreaChange={onAreaChange}
      onSearchSubmit={onSearchSubmit}
      contributeHref="/contribute/ambulance"
    />
  )
}
