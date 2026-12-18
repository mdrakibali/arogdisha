import { and, eq, sql } from "drizzle-orm"

import type { Database } from "../../db"
import { users } from "../../db/schema"
import { ApiError } from "../../utils/apiError"

export async function serializeAdminGovernance(tx: Pick<Database, "execute">) {
  // Serialize governance writes, including decisions that span multiple users.
  await tx.execute(sql`select pg_advisory_xact_lock(14142, 1)`)
}

export async function lockAdminGovernance(
  tx: Pick<Database, "execute" | "select">,
  actorUserId: string,
): Promise<void> {
  await serializeAdminGovernance(tx)
  const [actor] = await tx
    .select({ id: users.id })
    .from(users)
    .where(
      and(
        eq(users.id, actorUserId),
        eq(users.role, "ADMIN"),
        eq(users.status, "ACTIVE"),
      ),
    )
    .limit(1)

  if (!actor) throw ApiError.forbidden()
}
