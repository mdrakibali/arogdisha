"use client"

import { DirectorySearch } from "@/components/shared/directory-search"
import type { TestAreaOption } from "@/types/test.type"

type TestDirectoryIntroProps = {
  readonly searchQuery: string
  readonly selectedArea: string
  readonly areaOptions: readonly TestAreaOption[]
  readonly onSearchQueryChange: (value: string) => void
  readonly onAreaChange: (value: string) => void
  readonly onSearchSubmit: () => void
}

export function TestDirectoryIntro({
  searchQuery,
  selectedArea,
  areaOptions,
  onSearchQueryChange,
  onAreaChange,
  onSearchSubmit,
}: TestDirectoryIntroProps) {
  return (
    <DirectorySearch
      illustration="banner-tests"
      headingId="tests-directory-heading"
      breadcrumb="টেস্টের দাম"
      title="কোন টেস্টের খরচ কত"
      description="বেশির ভাগ টেস্টের সরকারি রেট এখানে আছে। ক্লিনিকের দাম তার সঙ্গে মিলিয়ে নিন।"
      searchLabel="টেস্টের নাম লিখুন — CBC, X-ray"
      searchQuery={searchQuery}
      selectedArea={selectedArea}
      areaOptions={areaOptions}
      onSearchQueryChange={onSearchQueryChange}
      onAreaChange={onAreaChange}
      onSearchSubmit={onSearchSubmit}
    />
  )
}
