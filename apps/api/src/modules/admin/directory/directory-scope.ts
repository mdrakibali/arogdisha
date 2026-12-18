import { sql } from "drizzle-orm"

import type { Database } from "../../../db"
import type { AuthUser } from "../../../types/env"
import { delegatedScopeFilter } from "../../../middleware/authorization"
import { ApiError } from "../../../utils/apiError"

export type DirectoryActor = Pick<AuthUser, "id" | "role">

export function facilityScopeCategory(
  type: "hospital" | "clinic_diagnostic" | "blood_bank" | "pharmacy",
) {
  if (type === "hospital") return null
  return type === "clinic_diagnostic" ? "clinic" : type
}

export async function assertDirectoryScope(
  db: Pick<Database, "select" | "execute">,
  actor: DirectoryActor,
  scope: { upazilaId?: string | null; category?: string | null } = {},
) {
  if (actor.role === "ADMIN" || actor.role === "MODERATOR") return
  if (actor.role !== "VERIFIER") throw ApiError.forbidden()

  const allowed = delegatedScopeFilter(db, actor.id, "VERIFIER", scope)
  const { rows } = await db.execute<{ allowed: boolean }>(
    sql`select ${allowed} as allowed`,
  )
  if (rows[0]?.allowed !== true) throw ApiError.forbidden()
}
