"use client"

import { type ReactNode, useState } from "react"
import { ChevronDown, SlidersHorizontal, X } from "lucide-react"

import { cn } from "cn"

import type { FilterGroupConfig } from "@/types/filter.type"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Checkbox } from "@arogdisha/ui/components/ui/checkbox"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@arogdisha/ui/components/ui/sheet"

interface FilterSidebarProps {
  readonly ariaLabel: string
  readonly groups: readonly FilterGroupConfig[]
  readonly onApply: () => void
  readonly extraFields?: ReactNode
  readonly onReset?: () => void
}

function ActiveFilterChips({
  groups,
  onReset,
}: {
  readonly groups: readonly FilterGroupConfig[]
  readonly onReset?: () => void
}) {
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

const INITIAL_VISIBLE_OPTIONS = 6

function FilterGroupList({
  groups,
  extraFields,
  idPrefix,
}: {
  readonly groups: readonly FilterGroupConfig[]
  readonly extraFields?: ReactNode
  readonly idPrefix: string
}) {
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
                      : `আরও দেখুন (+${new Intl.NumberFormat("bn-BD").format(hiddenCount)})`}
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

export function FilterSidebar({
  ariaLabel,
  groups,
  onApply,
  onReset,
  extraFields,
}: FilterSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const selectedCount = groups.reduce(
    (sum, group) => sum + group.selectedIds.length,
    0,
  )

  return (
    <>
      <div className="space-y-2.5 lg:hidden">
        <div className="flex items-center gap-2">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="default"
                  className="min-h-11 flex-1 justify-between rounded-lg border-border bg-background text-sm font-semibold text-primary"
                />
              }
            >
              <span className="flex items-center gap-2">
                <SlidersHorizontal
                  className="size-4 text-action"
                  aria-hidden="true"
                />
                <span>ফিল্টার করুন</span>
              </span>
              {selectedCount > 0 ? (
                <Badge
                  variant="secondary"
                  className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-primary"
                >
                  {selectedCount}
                </Badge>
              ) : null}
            </SheetTrigger>

            <SheetContent
              side="bottom"
              showCloseButton={false}
              className="max-h-[84vh] rounded-t-3xl p-0"
            >
              <div
                aria-hidden="true"
                className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-border"
              />
              <SheetHeader className="flex-row items-center justify-between border-b border-border px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <SheetTitle className="text-base font-bold text-primary">
                    ফিল্টার
                  </SheetTitle>
                  {selectedCount > 0 ? (
                    <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-primary">
                      {selectedCount}টি নির্বাচিত
                    </span>
                  ) : null}
                </div>
                <SheetClose
                  render={
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-10 rounded-full"
                      aria-label="ফিল্টার বন্ধ করুন"
                    />
                  }
                >
                  <X className="size-5" aria-hidden="true" />
                </SheetClose>
              </SheetHeader>

              <div className="flex-1 overflow-y-auto px-4 py-2">
                <FilterGroupList
                  groups={groups}
                  extraFields={extraFields}
                  idPrefix="mobile"
                />
              </div>

              <div className="flex gap-2.5 border-t border-border bg-background px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                {onReset ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => {
                      onReset()
                      setMobileOpen(false)
                    }}
                    className="min-h-11 flex-1 rounded-lg"
                  >
                    মুছুন
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="action"
                  size="lg"
                  onClick={() => {
                    onApply()
                    setMobileOpen(false)
                  }}
                  className="min-h-11 flex-1 rounded-lg"
                >
                  ফলাফল দেখুন
                </Button>
              </div>
            </SheetContent>
          </Sheet>

          {selectedCount > 0 && onReset ? (
            <Button
              type="button"
              variant="ghost"
              size="default"
              onClick={onReset}
              className="min-h-11 rounded-lg px-3 text-sm text-destructive"
            >
              মুছুন
            </Button>
          ) : null}
        </div>

        <ActiveFilterChips groups={groups} onReset={onReset} />
      </div>

      <aside
        aria-label={ariaLabel}
        className="hidden flex-col gap-3 rounded-lg border border-border bg-background p-4 lg:sticky lg:top-24 lg:col-span-3 lg:flex"
      >
        <div className="flex items-center justify-between border-b border-border pb-2.5">
          <h2 className="text-base font-bold text-primary">ফিল্টার</h2>
          {selectedCount > 0 && onReset ? (
            <button
              type="button"
              onClick={onReset}
              className="text-xs font-medium text-action hover:underline"
            >
              সব মুছুন ({selectedCount})
            </button>
          ) : null}
        </div>

        <ActiveFilterChips groups={groups} />

        <FilterGroupList
          groups={groups}
          extraFields={extraFields}
          idPrefix="desktop"
        />

        <div className="flex flex-col gap-2 border-t border-border pt-3">
          <Button
            type="button"
            variant="action"
            size="default"
            onClick={onApply}
            className="min-h-10 w-full rounded-lg"
          >
            প্রয়োগ করুন
          </Button>
        </div>
      </aside>
    </>
  )
}
