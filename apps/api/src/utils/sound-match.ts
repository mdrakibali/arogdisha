import { SOUND_LETTERS, SOUND_REWRITES, soundPatterns } from "@arogdisha/utils"
import { and, sql, type SQL, type SQLWrapper } from "drizzle-orm"

const quoted = (text: string) => sql.raw(`'${text.replaceAll("'", "''")}'`)

/** `soundKey` from the shared package, computed by the database. */
export function soundKeySql(text: SQLWrapper): SQL {
  let value = sql`lower(coalesce(${text}, ''))`
  for (const [pattern, replacement] of SOUND_REWRITES)
    value = sql`regexp_replace(${value}, ${quoted(pattern)}, ${quoted(replacement)}, 'g')`
  const letters = sql`translate(${value}, ${quoted(SOUND_LETTERS.from)}, ${quoted(SOUND_LETTERS.to)})`
  return sql`(' ' || replace(regexp_replace(${letters}, '(.)~\\1', '\\1', 'g'), '~', '') || ' ')`
}

/**
 * Finds a Bangla name typed in Latin letters or with another spelling. Used
 * next to the exact search, and undefined when only that one should run.
 */
export function soundsLike(text: SQLWrapper, query: string): SQL | undefined {
  const patterns = soundPatterns(query)
  if (patterns.length === 0) return undefined
  const key = soundKeySql(text)
  return and(...patterns.map((pattern) => sql`${key} ~ ${pattern}`))
}
