"use client"

import Link from "next/link"
import { Download, Plus, Search } from "lucide-react"

import {
  ADMIN_AREA_FILTER_OPTIONS,
  ADMIN_STATUS_FILTER_OPTIONS,
} from "@/constants/navigation.constant"
import { Button } from "@arogdisha/ui/components/ui/button"
import { Input } from "@arogdisha/ui/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@arogdisha/ui/components/ui/select"

type AdminToolbarProps = {
  readonly searchPlaceholder: string
  readonly searchValue: string
  readonly onSearchChange: (value: string) => void
  readonly statusValue: string
  readonly onStatusChange?: (value: string) => void
  readonly areaValue: string
  readonly onAreaChange?: (value: string) => void
  statusOptions?: ReadonlyArray<{ value: string; label: string }>
  areaOptions?: ReadonlyArray<{ value: string; label: string }>
  readonly addLabel?: string
  readonly addHref?: string
  readonly onExport?: () => void
}

export function AdminToolbar({
  searchPlaceholder,
  searchValue,
  onSearchChange,
  statusValue,
  onStatusChange,
  areaValue,
  onAreaChange,
  statusOptions = ADMIN_STATUS_FILTER_OPTIONS,
  areaOptions = ADMIN_AREA_FILTER_OPTIONS,
  addLabel,
  addHref,
  onExport,
}: AdminToolbarProps) {
  return (
    <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between lg:gap-3">
      <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2.5">
        <div className="relative w-full sm:min-w-[220px] sm:max-w-xs sm:flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="min-h-10 rounded-xl pl-9 sm:rounded-md"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-2.5">
          <Select
            items={statusOptions}
            disabled={!onStatusChange}
            value={statusValue}
            onValueChange={(value) => {
              if (value) onStatusChange?.(value)
            }}
          >
            <SelectTrigger
              aria-label="অবস্থা অনুযায়ী ফিল্টার"
              className="min-h-10 w-full rounded-xl bg-background sm:w-[165px] sm:rounded-md"
            >
              <SelectValue placeholder="সব অবস্থা" />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            items={areaOptions}
            disabled={!onAreaChange}
            value={areaValue}
            onValueChange={(value) => {
              if (value) onAreaChange?.(value)
            }}
          >
            <SelectTrigger
              aria-label="এলাকা অনুযায়ী ফিল্টার"
              className="min-h-10 w-full rounded-xl bg-background sm:w-[160px] sm:rounded-md"
            >
              <SelectValue placeholder="সব এলাকা" />
            </SelectTrigger>
            <SelectContent>
              {areaOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:flex-wrap sm:gap-2.5">
        <Button
          type="button"
          variant="outline"
          size="default"
          onClick={onExport}
          disabled={!onExport}
          className="min-h-10 flex-1 gap-2 rounded-xl text-primary sm:flex-none sm:rounded-md"
        >
          <Download className="size-4" aria-hidden="true" />
          <span>এক্সপোর্ট</span>
        </Button>

        {addLabel && addHref ? (
          <Button
            variant="action"
            size="default"
            className="min-h-10 flex-1 gap-1.5 rounded-xl sm:flex-none sm:rounded-md"
            render={<Link href={addHref} />}
          >
            <Plus className="size-4" aria-hidden="true" />
            <span className="truncate">{addLabel}</span>
          </Button>
        ) : null}
      </div>
    </div>
  )
}
