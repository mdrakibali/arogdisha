import type { ElementType } from "react"
import { ArrowLeft } from "lucide-react"

import { Button } from "../ui/button"

export interface BreadcrumbItem {
  readonly label: string
  readonly href?: string
}

export type PageBreadcrumbProps = {
  readonly items: readonly BreadcrumbItem[]
  readonly backHref?: string
  readonly backLabel?: string
  readonly LinkComponent?: ElementType
}

export function PageBreadcrumb({
  items,
  backHref,
  backLabel = "ফিরে যান",
  LinkComponent = "a",
}: PageBreadcrumbProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <nav
        aria-label="ব্রেডক্রাম্ব"
        className="flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground sm:text-base"
      >
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <span
              key={item.label + index}
              className="inline-flex items-center gap-2"
            >
              {index > 0 ? <span aria-hidden="true">/</span> : null}
              {item.href && !isLast ? (
                <LinkComponent
                  href={item.href}
                  className="rounded-sm transition-colors hover:text-primary"
                >
                  {item.label}
                </LinkComponent>
              ) : (
                <span className={isLast ? "text-foreground" : undefined}>
                  {item.label}
                </span>
              )}
            </span>
          )
        })}
      </nav>

      {backHref ? (
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 text-primary"
          render={<LinkComponent href={backHref} />}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>{backLabel}</span>
        </Button>
      ) : null}
    </div>
  )
}
