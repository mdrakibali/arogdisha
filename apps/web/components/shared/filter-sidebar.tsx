"use client"

import { useState } from "react"
import { SlidersHorizontal, X } from "lucide-react"
import { toBengaliNumber } from "@arogdisha/utils"

import { ActiveFilterChips } from "@/components/shared/active-filter-chips"
import { FilterGroupList } from "@/components/shared/filter-group-list"
import type { FilterSidebarProps } from "@/types/filter.type"
import { Badge } from "@arogdisha/ui/components/ui/badge"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@arogdisha/ui/components/ui/sheet"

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
                  {toBengaliNumber(selectedCount)}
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
                      {toBengaliNumber(selectedCount)}টি বেছে নেওয়া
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
              সব মুছুন ({toBengaliNumber(selectedCount)})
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
