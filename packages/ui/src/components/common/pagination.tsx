import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react"
import { cn } from "cn"

export type PaginationProps = {
  readonly page: number
  readonly totalPages?: number
  readonly hasMore: boolean
  readonly totalItems?: number
  readonly ariaLabel?: string
  readonly showSinglePage?: boolean
  readonly hrefForPage: (page: number) => string
  readonly className?: string
}

const BN_NUMBER = new Intl.NumberFormat("bn-BD")

function buildPageRange(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1)
  }

  const pages: (number | "ellipsis")[] = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(total - 1, current + 1)

  if (start > 2) pages.push("ellipsis")
  for (let p = start; p <= end; p++) pages.push(p)
  if (end < total - 1) pages.push("ellipsis")
  pages.push(total)

  return pages
}

export function Pagination({
  page,
  totalPages,
  hasMore,
  totalItems,
  ariaLabel = "পৃষ্ঠা নেভিগেশন",
  showSinglePage = false,
  hrefForPage,
  className,
}: PaginationProps) {
  const computedTotalPages =
    totalPages ?? (hasMore ? Math.max(page + 1, page) : page)
  const isSinglePage = page <= 1 && !hasMore && computedTotalPages <= 1

  if (isSinglePage && !showSinglePage) return null

  const canGoPrev = page > 1
  const canGoNext = hasMore && page < 1000
  const pageItems = buildPageRange(page, computedTotalPages)

  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        "flex flex-col items-center justify-between gap-3 pt-2 sm:flex-row",
        className,
      )}
    >
      <p className="text-xs text-muted-foreground sm:text-sm">
        পৃষ্ঠা <span className="font-semibold text-foreground">{BN_NUMBER.format(page)}</span>
        {computedTotalPages > 1 ? (
          <>
            {" "}
            / {BN_NUMBER.format(computedTotalPages)}
          </>
        ) : null}
        {typeof totalItems === "number" ? (
          <>
            {" "}
            · মোট{" "}
            <span className="font-semibold text-foreground">
              {BN_NUMBER.format(totalItems)}
            </span>
            টি ফলাফল
          </>
        ) : null}
      </p>

      <div className="flex items-center gap-1.5">
        {canGoPrev ? (
          <a
            href={hrefForPage(page - 1)}
            aria-label="আগের পৃষ্ঠা"
            className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-border bg-background px-3 text-sm font-medium text-primary transition-colors hover:border-action/50 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            <span>আগে</span>
          </a>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex min-h-10 cursor-not-allowed items-center gap-1 rounded-lg border border-border/60 bg-muted/40 px-3 text-sm font-medium text-muted-foreground/60"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            <span>আগে</span>
          </span>
        )}

        <div className="hidden items-center gap-1 sm:flex">
          {pageItems.map((item, index) => {
            if (item === "ellipsis") {
              return (
                <span
                  key={`ellipsis-${index}`}
                  className="inline-flex size-10 items-center justify-center text-muted-foreground"
                  aria-hidden="true"
                >
                  <MoreHorizontal className="size-4" />
                </span>
              )
            }

            const active = item === page
            return (
              <a
                key={item}
                href={hrefForPage(item)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex size-10 items-center justify-center rounded-lg border text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  active
                    ? "border-action bg-action text-action-foreground"
                    : "border-border bg-background text-foreground hover:border-action/50 hover:bg-muted hover:text-primary",
                )}
              >
                {BN_NUMBER.format(item)}
              </a>
            )
          })}
        </div>

        <span
          aria-current="page"
          className="inline-flex min-h-10 min-w-12 items-center justify-center rounded-lg border border-action bg-accent px-3 text-sm font-semibold text-primary sm:hidden"
        >
          {BN_NUMBER.format(page)}
        </span>

        {canGoNext ? (
          <a
            href={hrefForPage(page + 1)}
            aria-label="পরের পৃষ্ঠা"
            className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-border bg-background px-3 text-sm font-medium text-primary transition-colors hover:border-action/50 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span>পরে</span>
            <ChevronRight className="size-4" aria-hidden="true" />
          </a>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex min-h-10 cursor-not-allowed items-center gap-1 rounded-lg border border-border/60 bg-muted/40 px-3 text-sm font-medium text-muted-foreground/60"
          >
            <span>পরে</span>
            <ChevronRight className="size-4" aria-hidden="true" />
          </span>
        )}
      </div>
    </nav>
  )
}

