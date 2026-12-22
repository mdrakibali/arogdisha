/**
 * Escapes the LIKE/ILIKE metacharacters (`\`, `%`, `_`) so user input is
 * matched literally. PostgreSQL uses backslash as the default escape
 * character, so no explicit `ESCAPE` clause is required.
 */
export function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`)
}

/**
 * Builds a case-insensitive "contains" pattern from raw user input, or
 * `undefined` when the (trimmed) input is empty.
 */
export function containsPattern(raw?: string | null): string | undefined {
  const normalized = raw?.trim().replace(/\s+/g, " ")
  if (!normalized) return undefined
  return `%${escapeLikePattern(normalized)}%`
}
