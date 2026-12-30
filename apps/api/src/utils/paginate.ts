import { DEFAULT_PAGE_SIZE } from "@arogdisha/contracts"

export interface PaginationOptions {
  page?: number
  limit?: number
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
  hasMore: boolean
}

export function getPaginationParams(options: PaginationOptions) {
  const page = Math.max(1, Math.trunc(Number(options.page) || 1))
  const limit = Math.max(
    1,
    Math.min(100, Math.trunc(Number(options.limit) || DEFAULT_PAGE_SIZE)),
  )
  const offset = (page - 1) * limit
  return { page, limit, offset }
}

export function buildPaginationMeta(
  total: number,
  page: number,
  limit: number,
): PaginationMeta {
  const totalPages = Math.max(1, Math.ceil(total / limit))
  return {
    page,
    limit,
    total,
    totalPages,
    hasMore: page < totalPages,
  }
}
