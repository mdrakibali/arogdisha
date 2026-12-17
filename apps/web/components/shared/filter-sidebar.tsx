"use client"

import type { FilterGroupConfig } from "@/types/filter.type"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Checkbox } from "@arogdisha/ui/components/ui/checkbox"
import { Label } from "@arogdisha/ui/components/ui/label"

interface FilterSidebarProps {
  readonly ariaLabel: string
  readonly groups: readonly FilterGroupConfig[]
  readonly onApply: () => void
  readonly onReset?: () => void
}

export function FilterSidebar({
  ariaLabel,
  groups,
  onApply,
  onReset,
}: FilterSidebarProps) {
  return (
    <aside
      aria-label={ariaLabel}
      className="flex flex-col gap-3.5 rounded-xl border border-border bg-background p-4.5 lg:col-span-3"
    >
      <h2 className="text-2xl font-bold text-primary">ফিল্টার</h2>
      {groups.map((group) => (
        <fieldset
          key={group.id}
          className="border-t border-border pt-3"
        >
          <legend className="mb-2.5 text-lg font-semibold text-primary">
            {group.title}
          </legend>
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
        </fieldset>
      ))}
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
