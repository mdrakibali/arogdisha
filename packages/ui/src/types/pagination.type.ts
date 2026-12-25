import type { ComponentProps, ElementType } from "react"

export type PageItem = number | "ellipsis"

export type PaginationLinkProps = ComponentProps<"a"> & {
  readonly href: string
}

export type PaginationProps = {
  readonly page: number
  readonly totalPages?: number
  readonly hasMore: boolean
  readonly totalItems?: number
  readonly ariaLabel?: string
  readonly showSinglePage?: boolean
  readonly hrefForPage: (page: number) => string
  /** Pass the router link of the app so that a page change does not reload. */
  readonly linkComponent?: ElementType<PaginationLinkProps>
  readonly className?: string
}
