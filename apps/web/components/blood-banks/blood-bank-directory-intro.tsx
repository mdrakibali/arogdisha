"use client"

import { DirectorySearch } from "@/components/shared/directory-search"
import type { BloodBankAreaOption } from "@/types/blood-bank.type"

type BloodBankDirectoryIntroProps = {
  readonly searchQuery: string
  readonly selectedArea: string
  readonly areaOptions: readonly BloodBankAreaOption[]
  readonly onSearchQueryChange: (value: string) => void
  readonly onAreaChange: (value: string) => void
  readonly onSearchSubmit: () => void
}

export function BloodBankDirectoryIntro({
  searchQuery,
  selectedArea,
  areaOptions,
  onSearchQueryChange,
  onAreaChange,
  onSearchSubmit,
}: BloodBankDirectoryIntroProps) {
  return (
    <DirectorySearch
      illustration="banner-blood"
      headingId="blood-banks-heading"
      breadcrumb="ব্লাড ব্যাংক খুঁজুন"
      title="ব্লাড ব্যাংক খুঁজুন"
      description="রক্ত পরিসঞ্চালন কেন্দ্রের ঠিকানা ও যোগাযোগ; রক্তের মজুত সরাসরি নিশ্চিত করুন।"
      searchLabel="প্রতিষ্ঠানের নাম বা এলাকা লিখুন"
      searchQuery={searchQuery}
      selectedArea={selectedArea}
      areaOptions={areaOptions}
      onSearchQueryChange={onSearchQueryChange}
      onAreaChange={onAreaChange}
      onSearchSubmit={onSearchSubmit}
      contributeHref="/contribute/blood-bank"
      extraAction={{
        label: "Google Maps-এ ব্লাড ব্যাংক খুঁজুন",
        href: "https://www.google.com/maps/search/?api=1&query=Blood%20bank%20Thakurgaon%20Bangladesh",
        external: true,
      }}
    />
  )
}
