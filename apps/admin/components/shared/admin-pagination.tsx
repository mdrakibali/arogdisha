"use client"

import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import type { PaginationMeta } from "@arogdisha/contracts"
import { Pagination } from "@arogdisha/ui/components/common/pagination"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@arogdisha/ui/components/ui/select"

const PAGE_SIZE_OPTIONS = [10, 20, 50] as const

export function AdminPagination({
  meta,
  changeLimit,
}: {
  meta: PaginationMeta
  changeLimit: (value: string) => void
}) {
  const params = useSearchParams()
  const pathname = usePathname()

  function href(page: number) {
    const next = new URLSearchParams(params)
    next.set("page", String(page))
    return `${pathname}?${next}`
  }

  const totalPages =
    typeof meta.total === "number" && meta.limit > 0
      ? Math.max(1, Math.ceil(meta.total / meta.limit))
      : undefined

  return (
    <div className="flex flex-col gap-3 border-t border-border pt-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">
        <span>প্রতি পৃষ্ঠায়</span>
        <Select
          value={String(meta.limit)}
          onValueChange={(value) => {
            if (value) changeLimit(value)
          }}
        >
          <SelectTrigger
            aria-label="প্রতি পৃষ্ঠায় রেকর্ডের সংখ্যা"
            className="h-9 w-20 rounded-lg bg-background"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAGE_SIZE_OPTIONS.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {new Intl.NumberFormat("bn-BD").format(size)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Pagination
        page={meta.page}
        totalPages={totalPages}
        hasMore={meta.hasMore}
        totalItems={meta.total}
        ariaLabel="পৃষ্ঠা পরিবর্তন"
        showSinglePage
        hrefForPage={href}
        linkComponent={Link}
        className="flex-1 pt-0 lg:justify-end"
      />
    </div>
  )
}
