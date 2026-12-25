import { createHash } from "node:crypto"

import type { NodePgQueryResultHKT } from "drizzle-orm/node-postgres"
import type { PgTransaction } from "drizzle-orm/pg-core"

export type SeedTx = PgTransaction<
  NodePgQueryResultHKT,
  Record<string, never>,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  any
>

/** The same natural key always gives the same id, so a rerun adds nothing. */
export function seedId(kind: string, key: string): string {
  const hex = createHash("sha256").update(`${kind}:${key}`).digest("hex")
  const variant = ((parseInt(hex[16]!, 16) & 0x3) | 0x8).toString(16)
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    `5${hex.slice(13, 16)}`,
    `${variant}${hex.slice(17, 20)}`,
    hex.slice(20, 32),
  ].join("-")
}

export const sourceIdOf = (key: string) => seedId("source", key)

export const PUBLISHED_UNVERIFIED = {
  publicationStatus: "PUBLISHED",
  verificationStatus: "PENDING",
} as const

export function requireId(ids: Map<string, string>, slug: string): string {
  const id = ids.get(slug)
  if (!id) throw new Error(`Seed reference "${slug}" does not exist.`)
  return id
}
