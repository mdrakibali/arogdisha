/** Columns that must never be returned by an admin mutation response. */
const INTERNAL_COLUMNS = [
  "deletedAt",
  "deletedBy",
  "isSample",
  "locationId",
] as const

type InternalColumn = (typeof INTERNAL_COLUMNS)[number]

/**
 * Admin create/update handlers return the stored row. Strip internal columns
 * (soft-delete bookkeeping, sample flag, location FK) so the response is a
 * whitelist-safe record rather than a raw database row (rule 18).
 */
export function toAdminRecord<T extends object>(row: T): Omit<T, InternalColumn>
export function toAdminRecord<T extends object>(
  row: T | undefined,
): Omit<T, InternalColumn> | undefined
export function toAdminRecord<T extends object>(row: T | undefined) {
  if (!row) return undefined
  const copy: Record<string, unknown> = { ...(row as Record<string, unknown>) }
  for (const column of INTERNAL_COLUMNS) delete copy[column]
  return copy
}
