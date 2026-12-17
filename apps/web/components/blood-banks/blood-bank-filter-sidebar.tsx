"use client"

import { FilterSidebar } from "@/components/shared/filter-sidebar"
import type { FilterGroupConfig, FilterOption } from "@/types/filter.type"

type BloodBankFilterSidebarProps = {
  readonly areaOptions: readonly FilterOption[]
  readonly typeOptions: readonly FilterOption[]
  readonly selectedAreas: readonly string[]
  readonly selectedTypes: readonly string[]
  readonly onToggleArea: (id: string) => void
  readonly onToggleType: (id: string) => void
  readonly onApply: () => void
  readonly onReset: () => void
}

export function BloodBankFilterSidebar({
  areaOptions,
  typeOptions,
  selectedAreas,
  selectedTypes,
  onToggleArea,
  onToggleType,
  onApply,
  onReset,
}: BloodBankFilterSidebarProps) {
  const groups: readonly FilterGroupConfig[] = [
    {
      id: "blood-bank-area",
      title: "এলাকা",
      options: areaOptions,
      selectedIds: selectedAreas,
      onToggle: onToggleArea,
    },
    {
      id: "blood-bank-type",
      title: "প্রতিষ্ঠানের ধরন",
      options: typeOptions,
      selectedIds: selectedTypes,
      onToggle: onToggleType,
    },
  ]

  return (
    <FilterSidebar
      ariaLabel="ব্লাড ব্যাংক ফিল্টার"
      groups={groups}
      onApply={onApply}
      onReset={onReset}
    />
  )
}

