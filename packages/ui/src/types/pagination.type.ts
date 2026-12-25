export type PageItem = number | "ellipsis"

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
