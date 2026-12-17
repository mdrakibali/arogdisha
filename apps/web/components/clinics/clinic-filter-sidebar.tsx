"use client"

import type { ClinicFilterOption } from "@/types/clinic.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Checkbox } from "@arogdisha/ui/components/ui/checkbox"
import { Label } from "@arogdisha/ui/components/ui/label"

interface FilterGroupProps {
  readonly title: string
  readonly prefix: string
  readonly options: readonly ClinicFilterOption[]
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
    <fieldset className="border-t border-border pt-3">
      <legend className="mb-2.5 text-lg font-semibold text-primary">
        {title}
      </legend>
      <div className="flex flex-col gap-2.5">
        {options.map((item) => (
          <div key={item.id} className="flex min-h-11 items-center gap-2.5">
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
    </fieldset>
  )
}

interface ClinicFilterSidebarProps {
  readonly categoryOptions: readonly ClinicFilterOption[]
  readonly areaOptions: readonly ClinicFilterOption[]
  readonly infoOptions: readonly ClinicFilterOption[]
  readonly selectedCategories: readonly string[]
  readonly selectedAreas: readonly string[]
  readonly selectedInfo: readonly string[]
  readonly onToggleCategory: (id: string) => void
  readonly onToggleArea: (id: string) => void
  readonly onToggleInfo: (id: string) => void
  readonly onApply: () => void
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
}: ClinicFilterSidebarProps) {
  return (
    <aside
      aria-label="ক্লিনিক ও ডায়াগনস্টিক ফিল্টার"
      className="flex flex-col gap-3.5 rounded-xl border border-border bg-background p-4.5 lg:col-span-3"
    >
      <h2 className="text-2xl font-bold text-primary">ফিল্টার</h2>
      <FilterGroup
        title="সেবার ধরন"
        prefix="service"
        options={categoryOptions}
        selectedIds={selectedCategories}
        onToggle={onToggleCategory}
      />
      <FilterGroup
        title="এলাকা"
        prefix="area"
        options={areaOptions}
        selectedIds={selectedAreas}
        onToggle={onToggleArea}
      />
      <FilterGroup
        title="তথ্য"
        prefix="info"
        options={infoOptions}
        selectedIds={selectedInfo}
        onToggle={onToggleInfo}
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
