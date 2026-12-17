"use client"

import { FilterSidebar } from "@/components/shared/filter-sidebar"
import type { FilterGroupConfig, FilterOption } from "@/types/filter.type"

type AmbulanceFilterSidebarProps = {
  readonly areaOptions: readonly FilterOption[]
  readonly infoOptions: readonly FilterOption[]
  readonly selectedAreas: readonly string[]
  readonly selectedInfo: readonly string[]
  readonly onToggleArea: (id: string) => void
  readonly onToggleInfo: (id: string) => void
  readonly onApply: () => void
  readonly onReset: () => void
}

export function AmbulanceFilterSidebar({
  areaOptions,
  infoOptions,
  selectedAreas,
  selectedInfo,
  onToggleArea,
  onToggleInfo,
  onApply,
  onReset,
}: AmbulanceFilterSidebarProps) {
  const groups: readonly FilterGroupConfig[] = [
    {
      id: "ambulance-area",
      title: "সেবার এলাকা",
      options: areaOptions,
      selectedIds: selectedAreas,
      onToggle: onToggleArea,
    },
    {
      id: "ambulance-info",
      title: "প্রকাশিত তথ্য",
      options: infoOptions,
      selectedIds: selectedInfo,
      onToggle: onToggleInfo,
    },
  ]

  return (
    <FilterSidebar
      ariaLabel="অ্যাম্বুলেন্স ফিল্টার"
      groups={groups}
      onApply={onApply}
      onReset={onReset}
    />
  )
}

