import type { ReactNode } from "react"
import type { PaginationMeta } from "@arogdisha/contracts"

import { DirectoryPagination } from "@/components/shared/directory-pagination"
import type { RouteQuery } from "@/lib/route-query"

export function DirectoryPageResults({
  pathname,
  meta,
  query,
  empty,
  children,
}: {
  pathname: string
  meta: PaginationMeta
  query: RouteQuery
  empty: boolean
  children: ReactNode
}) {
  return (
    <section
      className="container space-y-5 py-10"
      aria-labelledby="directory-results-heading"
    >
      <h2
        id="directory-results-heading"
        className="text-2xl font-bold text-primary"
      >
        অনুসন্ধানের ফলাফল
      </h2>
      {empty ? (
        <p className="rounded-xl border border-border bg-muted p-6 text-muted-foreground">
          এই পৃষ্ঠায় কোনো প্রকাশিত ফলাফল পাওয়া যায়নি।
        </p>
      ) : (
        <div className="space-y-4">{children}</div>
      )}
      <DirectoryPagination pathname={pathname} meta={meta} query={query} />
    </section>
  )
}
