"use client"

import { FilterSidebar } from "@/components/shared/filter-sidebar"
import type { FilterGroupConfig, FilterOption } from "@/types/filter.type"

interface ClinicFilterSidebarProps {
  readonly categoryOptions: readonly FilterOption[]
  readonly areaOptions: readonly FilterOption[]
  readonly infoOptions: readonly FilterOption[]
  readonly selectedCategories: readonly string[]
  readonly selectedAreas: readonly string[]
  readonly selectedInfo: readonly string[]
  readonly onToggleCategory: (id: string) => void
  readonly onToggleArea: (id: string) => void
  readonly onToggleInfo: (id: string) => void
  readonly onApply: () => void
  readonly onReset: () => void
}

export function ClinicFilterSidebar({
  categoryOptions,
  areaOptions,
  infoOptions,
  selectedCategories,
  selectedAreas,
  selectedInfo,
  onToggleCategory,
  onToggleArea,
  onToggleInfo,
  onApply,
  onReset,
}: ClinicFilterSidebarProps) {
  const groups: readonly FilterGroupConfig[] = [
    {
      id: "service",
      title: "সেবার ধরন",
      options: categoryOptions,
      selectedIds: selectedCategories,
      onToggle: onToggleCategory,
    },
    {
      id: "clinic-area",
      title: "এলাকা",
      options: areaOptions,
      selectedIds: selectedAreas,
      onToggle: onToggleArea,
    },
    {
      id: "clinic-info",
      title: "তথ্য",
      options: infoOptions,
      selectedIds: selectedInfo,
      onToggle: onToggleInfo,
    },
  ]

  return (
    <FilterSidebar
      ariaLabel="ক্লিনিক ও ডায়াগনস্টিক ফিল্টার"
      groups={groups}
      onApply={onApply}
      onReset={onReset}
    />
  )
}
