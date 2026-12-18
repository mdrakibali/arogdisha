import { ApiError } from "./apiError"

export type SortOrder = "asc" | "desc"

export function resolveSortOrder(order?: string): SortOrder {
  return order === "desc" ? "desc" : "asc"
}

export function resolveSortColumn<T extends Record<string, unknown>>(
  sortParam: string | undefined,
  allowedColumns: T,
  defaultKey: keyof T,
): T[keyof T] {
  if (!sortParam) {
    return allowedColumns[defaultKey]
  }

  if (Object.prototype.hasOwnProperty.call(allowedColumns, sortParam)) {
    return allowedColumns[sortParam as keyof T]
  }

  throw ApiError.badRequest("অবৈধ সর্টিং ফিল্ড নির্বাচন করা হয়েছে।")
}

export function normalizeSearchQuery(raw?: string): string | undefined {
  if (!raw) {
    return undefined
  }
  const normalized = raw.trim().replace(/\s+/g, " ")
  return normalized.length > 0 ? normalized : undefined
}

