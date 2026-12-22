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
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-wrap items-center gap-2.5">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="pl-9"
          />
        </div>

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
            className="w-[165px] bg-background"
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
            className="w-[160px] bg-background"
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

      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          type="button"
          variant="outline"
          size="default"
          onClick={onExport}
          disabled={!onExport}
          className="gap-2 text-primary"
        >
          <Download className="size-4" aria-hidden="true" />
          <span>এক্সপোর্ট</span>
        </Button>

        {addLabel && addHref ? (
          <Button
            variant="action"
            size="default"
            className="gap-1.5"
            render={<Link href={addHref} />}
          >
            <Plus className="size-4" aria-hidden="true" />
            <span>{addLabel}</span>
          </Button>
        ) : null}
      </div>
    </div>
  )
}
