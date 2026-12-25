"use client"

import { X } from "lucide-react"

import type { ActiveFilterChipsProps } from "@/types/filter.type"

export function ActiveFilterChips({ groups, onReset }: ActiveFilterChipsProps) {
  const chips = groups.flatMap((group) =>
    group.selectedIds.map((id) => {
      const option = group.options.find((item) => item.id === id)
      return {
        key: `${group.id}:${id}`,
        label: option?.label ?? id,
        onRemove: () => group.onToggle(id),
      }
    }),
  )

  if (chips.length === 0) return null

  return (
    <div
      aria-label="নির্বাচিত ফিল্টারসমূহ"
      className="flex flex-wrap items-center gap-1.5"
    >
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.onRemove}
          className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-action/30 bg-accent px-2.5 py-1 text-xs font-medium text-primary transition-colors hover:border-action hover:bg-accent/80"
          aria-label={`${chip.label} ফিল্টার সরান`}
        >
          <span className="max-w-[160px] truncate">{chip.label}</span>
          <X className="size-3.5 shrink-0 text-action" aria-hidden="true" />
        </button>
      ))}
      {onReset && chips.length > 1 ? (
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-8 items-center px-2 text-xs font-medium text-destructive hover:underline"
        >
          সব মুছুন
        </button>
      ) : null}
    </div>
  )
}
