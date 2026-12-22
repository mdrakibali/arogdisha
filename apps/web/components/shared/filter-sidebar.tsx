"use client"

import type { ReactNode } from "react"

import type { FilterGroupConfig } from "@/types/filter.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Checkbox } from "@arogdisha/ui/components/ui/checkbox"
import { FieldLegend, FieldSet } from "@arogdisha/ui/components/ui/field"
import { Label } from "@arogdisha/ui/components/ui/label"

interface FilterSidebarProps {
  readonly ariaLabel: string
  readonly groups: readonly FilterGroupConfig[]
  readonly onApply: () => void
  readonly extraFields?: ReactNode
  readonly onReset?: () => void
}

export function FilterSidebar({
  ariaLabel,
  groups,
  onApply,
  onReset,
  extraFields,
}: FilterSidebarProps) {
  return (
    <aside
      aria-label={ariaLabel}
      className="flex flex-col gap-3.5 rounded-xl border border-border bg-background p-4.5 lg:col-span-3"
    >
      <h2 className="text-2xl font-bold text-primary">ফিল্টার</h2>
      {groups.map((group) => (
        <FieldSet key={group.id} className="gap-1 border-t border-border pt-3">
          <FieldLegend className="mb-1">{group.title}</FieldLegend>
          <div className="flex flex-col gap-1">
            {group.options.map((option) => {
              const inputId = `${group.id}-${option.id}`

              return (
                <div
                  key={option.id}
                  className="flex min-h-11 items-center gap-2.5"
                >
                  <Checkbox
                    id={inputId}
                    checked={group.selectedIds.includes(option.id)}
                    onCheckedChange={() => group.onToggle(option.id)}
                  />
                  <Label
                    htmlFor={inputId}
                    className="cursor-pointer text-base font-normal text-foreground"
                  >
                    {option.label}
                  </Label>
                </div>
              )
            })}
          </div>
        </FieldSet>
      ))}
      {extraFields}
      <Button
        type="button"
        variant="action"
        size="lg"
        onClick={onApply}
        className="w-full"
      >
        ফিল্টার প্রয়োগ করুন
      </Button>
      {onReset ? (
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onReset}
          className="w-full"
        >
          ফিল্টার মুছুন
        </Button>
      ) : null}
    </aside>
  )
}
