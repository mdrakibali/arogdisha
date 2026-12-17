"use client"

import type { DoctorFilterOption } from "@/types/doctor.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Checkbox } from "@arogdisha/ui/components/ui/checkbox"
import { Label } from "@arogdisha/ui/components/ui/label"

interface FilterGroupProps {
  readonly title: string
  readonly prefix: string
  readonly options: readonly DoctorFilterOption[]
  readonly selectedIds: readonly string[]
  readonly onToggle: (id: string) => void
}

function FilterGroup({
  title,
  prefix,
  options,
  selectedIds,
  onToggle,
}: FilterGroupProps) {
  return (
    <div className="border-t border-border pt-3">
      <h3 className="mb-2.5 text-lg font-semibold text-primary">{title}</h3>
      <div className="space-y-2.5">
        {options.map((item) => (
          <div key={item.id} className="flex items-center gap-2.5">
            <Checkbox
              id={`${prefix}-${item.id}`}
              checked={selectedIds.includes(item.id)}
              onCheckedChange={() => onToggle(item.id)}
            />
            <Label
              htmlFor={`${prefix}-${item.id}`}
              className="cursor-pointer text-base font-normal text-foreground"
            >
              {item.label}
            </Label>
          </div>
        ))}
      </div>
    </div>
  )
}

interface DoctorFilterSidebarProps {
  readonly specialtyOptions: readonly DoctorFilterOption[]
  readonly areaOptions: readonly DoctorFilterOption[]
  readonly infoTypeOptions: readonly DoctorFilterOption[]
  readonly selectedSpecialties: readonly string[]
  readonly selectedAreas: readonly string[]
  readonly selectedInfoTypes: readonly string[]
  readonly onToggleSpecialty: (id: string) => void
  readonly onToggleArea: (id: string) => void
  readonly onToggleInfoType: (id: string) => void
  readonly onApply: () => void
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
}: DoctorFilterSidebarProps) {
  return (
    <aside
      aria-label="ডাক্তার ফিল্টার"
      className="space-y-3.5 rounded-xl border border-border bg-background p-4.5 lg:col-span-3"
    >
      <h2 className="text-2xl font-bold text-primary">ফিল্টার</h2>

      <FilterGroup
        title="বিশেষজ্ঞ বিভাগ"
        prefix="spec"
        options={specialtyOptions}
        selectedIds={selectedSpecialties}
        onToggle={onToggleSpecialty}
      />

      <FilterGroup
        title="এলাকা"
        prefix="area"
        options={areaOptions}
        selectedIds={selectedAreas}
        onToggle={onToggleArea}
      />

      <FilterGroup
        title="তথ্যের ধরন"
        prefix="info"
        options={infoTypeOptions}
        selectedIds={selectedInfoTypes}
        onToggle={onToggleInfoType}
      />

      <Button
        type="button"
        variant="action"
        size="lg"
        onClick={onApply}
        className="w-full"
      >
        ফিল্টার প্রয়োগ করুন
      </Button>
    </aside>
  )
}

