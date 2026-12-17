"use client"

import { FilterSidebar } from "@/components/shared/filter-sidebar"
import type { FilterGroupConfig, FilterOption } from "@/types/filter.type"

interface DoctorFilterSidebarProps {
  readonly specialtyOptions: readonly FilterOption[]
  readonly areaOptions: readonly FilterOption[]
  readonly infoTypeOptions: readonly FilterOption[]
  readonly selectedSpecialties: readonly string[]
  readonly selectedAreas: readonly string[]
  readonly selectedInfoTypes: readonly string[]
  readonly onToggleSpecialty: (id: string) => void
  readonly onToggleArea: (id: string) => void
  readonly onToggleInfoType: (id: string) => void
  readonly onApply: () => void
  readonly onReset: () => void
}

export function DoctorFilterSidebar({
  specialtyOptions,
  areaOptions,
  infoTypeOptions,
  selectedSpecialties,
  selectedAreas,
  selectedInfoTypes,
  onToggleSpecialty,
  onToggleArea,
  onToggleInfoType,
  onApply,
  onReset,
}: DoctorFilterSidebarProps) {
  const groups: readonly FilterGroupConfig[] = [
    {
      id: "specialty",
      title: "বিশেষজ্ঞ বিভাগ",
      options: specialtyOptions,
      selectedIds: selectedSpecialties,
      onToggle: onToggleSpecialty,
    },
    {
      id: "doctor-area",
      title: "এলাকা",
      options: areaOptions,
      selectedIds: selectedAreas,
      onToggle: onToggleArea,
    },
    {
      id: "doctor-info",
      title: "তথ্যের ধরন",
      options: infoTypeOptions,
      selectedIds: selectedInfoTypes,
      onToggle: onToggleInfoType,
    },
  ]

  return (
    <FilterSidebar
      ariaLabel="ডাক্তার ফিল্টার"
      groups={groups}
      onApply={onApply}
      onReset={onReset}
    />
  )
}
