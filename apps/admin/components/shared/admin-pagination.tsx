"use client"

import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { Button } from "@arogdisha/ui/components/ui/button"
import { FormSelect } from "@arogdisha/ui/components/common/form-select"
import type { PaginationMeta } from "@arogdisha/contracts"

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

  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <p className="text-sm text-muted-foreground">মোট {meta.total}টি রেকর্ড</p>
      <nav aria-label="পৃষ্ঠা পরিবর্তন" className="flex flex-wrap items-end gap-2">
        <FormSelect
          id="page-size"
          name="limit"
          label="প্রতি পৃষ্ঠায়"
          value={String(meta.limit)}
          onValueChange={changeLimit}
          options={[10, 20, 50].map((size) => ({
            value: String(size),
            label: String(size),
          }))}
        />
        <Button
          variant="outline"
          disabled={meta.page <= 1}
          render={
            meta.page > 1 ? <Link href={href(meta.page - 1)} /> : undefined
          }
        >
          আগের পৃষ্ঠা
        </Button>
        <Button
          variant="outline"
          disabled={!meta.hasMore}
          render={
            meta.hasMore ? <Link href={href(meta.page + 1)} /> : undefined
          }
        >
          পরের পৃষ্ঠা
        </Button>
      </nav>
    </div>
  )
}
