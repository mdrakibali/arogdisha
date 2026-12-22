import Link from "next/link"
import type { PaginationMeta } from "@arogdisha/contracts"

import type { RouteQuery } from "@/lib/route-query"
import { Button } from "@arogdisha/ui/components/ui/button"

export function DirectoryPagination({
  pathname,
  pageKey = "page",
  meta,
  query,
  showSinglePage = false,
}: {
  pathname: string
  pageKey?: string
  meta: PaginationMeta
  query: RouteQuery
  showSinglePage?: boolean
}) {
  if (!showSinglePage && meta.page === 1 && !meta.hasMore) return null
  const number = new Intl.NumberFormat("bn-BD")
  function href(page: number) {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(query)) {
      if (typeof value === "string" && key !== pageKey) params.set(key, value)
    }
    if (page > 1) params.set(pageKey, String(page))
    return params.size ? `${pathname}?${params}` : pathname
  }
  return (
    <nav
      aria-label="ফলাফলের পৃষ্ঠা"
      className="flex flex-wrap items-center justify-center gap-2.5 pt-1"
    >
      <Button
        variant="outline"
        size="lg"
        className="text-primary"
        disabled={meta.page <= 1}
        nativeButton={meta.page <= 1}
        render={meta.page > 1 ? <Link href={href(meta.page - 1)} /> : undefined}
      >
        আগের পৃষ্ঠা
      </Button>
      <Button
        variant="action"
        size="lg"
        className="w-14"
        aria-current="page"
        render={<Link href={href(meta.page)} />}
        nativeButton={false}
      >
        {number.format(meta.page)}
      </Button>
      <Button
        variant="outline"
        size="lg"
        className="text-primary"
        disabled={!meta.hasMore || meta.page >= 1000}
        nativeButton={!meta.hasMore || meta.page >= 1000}
        render={
          meta.hasMore && meta.page < 1000 ? (
            <Link href={href(meta.page + 1)} />
          ) : undefined
        }
      >
        পরের পৃষ্ঠা
      </Button>
    </nav>
  )
}
