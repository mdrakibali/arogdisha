import Link from "next/link"
import type { PaginationMeta } from "@arogdisha/contracts"

import type { RouteQuery } from "@/lib/route-query"
import { Pagination } from "@arogdisha/ui/components/common/pagination"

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
  function href(page: number) {
    const params = new URLSearchParams()
    for (const [key, value] of Object.entries(query)) {
      if (typeof value === "string" && key !== pageKey) params.set(key, value)
    }
    if (page > 1) params.set(pageKey, String(page))
    return params.size ? `${pathname}?${params}` : pathname
  }

  const totalPages =
    typeof meta.total === "number" && meta.limit > 0
      ? Math.max(1, Math.ceil(meta.total / meta.limit))
      : undefined

  return (
    <Pagination
      page={meta.page}
      totalPages={totalPages}
      hasMore={meta.hasMore}
      totalItems={meta.total}
      ariaLabel="ফলাফলের পৃষ্ঠা"
      showSinglePage={showSinglePage}
      hrefForPage={href}
      linkComponent={Link}
    />
  )
}
