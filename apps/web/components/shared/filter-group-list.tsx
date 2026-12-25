"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "cn"

import type { FilterGroupListProps } from "@/types/filter.type"
import { Checkbox } from "@arogdisha/ui/components/ui/checkbox"

const INITIAL_VISIBLE_OPTIONS = 6
const BN_NUMBER = new Intl.NumberFormat("bn-BD")

export function FilterGroupList({
  groups,
  extraFields,
  idPrefix,
}: FilterGroupListProps) {
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(groups.map((group, index) => [group.id, index < 2])),
  )
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    {},
  )

  function toggleGroup(id: string) {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  function toggleExpanded(id: string) {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <div className="divide-y divide-border">
      {groups.map((group) => {
        const isOpen = openGroups[group.id] ?? true
        const isExpanded = expandedGroups[group.id] ?? false
        const count = group.selectedIds.length
        const hasMoreOptions = group.options.length > INITIAL_VISIBLE_OPTIONS
        const visibleOptions =
          isExpanded || !hasMoreOptions
            ? group.options
            : group.options.slice(0, INITIAL_VISIBLE_OPTIONS)
        const hiddenCount = group.options.length - INITIAL_VISIBLE_OPTIONS

        return (
          <fieldset key={group.id} className="py-3 first:pt-1">
            <legend className="sr-only">{group.title}</legend>
            <button
              type="button"
              onClick={() => toggleGroup(group.id)}
              aria-expanded={isOpen}
              className="flex min-h-9 w-full items-center justify-between gap-2 text-left text-sm font-semibold text-primary transition-colors hover:text-action"
            >
              <span className="flex items-center gap-2">
                <span>{group.title}</span>
                {count > 0 ? (
                  <span className="inline-flex size-5 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-primary">
                    {count}
                  </span>
                ) : null}
              </span>
              <ChevronDown
                className={cn(
                  "size-4 shrink-0 text-muted-foreground transition-transform duration-150",
                  isOpen ? "rotate-180" : "rotate-0",
                )}
                aria-hidden="true"
              />
            </button>

            {isOpen ? (
              <div className="mt-1.5 flex flex-col gap-0.5">
                {visibleOptions.map((option) => {
                  const inputId = `${idPrefix}-${group.id}-${option.id}`
                  const checked = group.selectedIds.includes(option.id)

                  return (
                    <label
                      key={option.id}
                      htmlFor={inputId}
                      className={cn(
                        "flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1 text-sm transition-colors",
                        checked
                          ? "bg-accent/70 font-medium text-primary"
                          : "text-foreground hover:bg-muted",
                      )}
                    >
                      <Checkbox
                        id={inputId}
                        checked={checked}
                        onCheckedChange={() => group.onToggle(option.id)}
                      />
                      <span className="leading-snug">{option.label}</span>
                    </label>
                  )
                })}

                {hasMoreOptions ? (
                  <button
                    type="button"
                    onClick={() => toggleExpanded(group.id)}
                    className="mt-1 inline-flex min-h-8 w-fit items-center rounded-md px-2 text-xs font-semibold text-action transition-colors hover:bg-accent/60 hover:text-primary"
                  >
                    {isExpanded
                      ? "কম দেখুন"
                      : `আরও দেখুন (+${BN_NUMBER.format(hiddenCount)})`}
                  </button>
                ) : null}
              </div>
            ) : null}
          </fieldset>
        )
      })}
      {extraFields ? <div className="pt-3">{extraFields}</div> : null}
    </div>
  )
}
