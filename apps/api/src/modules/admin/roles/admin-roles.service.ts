import type { AdminRoleDelegationInput } from "@arogdisha/contracts"
import { desc, eq, isNull } from "drizzle-orm"

import type { Database } from "../../../db"
import {
  auditEvents,
  roleDelegations,
  upazilas,
  users,
} from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"

export async function listRoleDelegations(db: Database) {
  const rows = await db
    .select({
      id: roleDelegations.id,
      userId: roleDelegations.userId,
      userName: users.name,
      userEmail: users.email,
      upazilaId: roleDelegations.upazilaId,
      upazilaSlug: upazilas.slug,
      upazilaName: upazilas.name,
      delegatedRole: roleDelegations.delegatedRole,
      categoryScope: roleDelegations.categoryScope,
      isActive: roleDelegations.isActive,
      expiresAt: roleDelegations.expiresAt,
      createdAt: roleDelegations.createdAt,
    })
    .from(roleDelegations)
    .innerJoin(users, eq(roleDelegations.userId, users.id))
    .leftJoin(upazilas, eq(roleDelegations.upazilaId, upazilas.id))
    .where(isNull(roleDelegations.revokedAt))
    .orderBy(desc(roleDelegations.createdAt))
    .limit(100)

  return rows.map((row) => ({
    ...row,
    expiresAt: row.expiresAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
  }))
}

export async function createRoleDelegation(
  db: Database,
  actorUserId: string,
  input: AdminRoleDelegationInput,
) {
  if (input.userId === actorUserId) {
    throw ApiError.forbidden("নিজের জন্য ডেলিগেশন তৈরি করা যাবে না।")
  }

  return db.transaction(async (tx) => {
    const [target] = await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, input.userId))
      .limit(1)
    if (!target) throw ApiError.notFound("ব্যবহারকারী খুঁজে পাওয়া যায়নি।")

    let upazilaId: string | null = null
    if (input.upazilaSlug) {
      const [upz] = await tx
        .select({ id: upazilas.id })
        .from(upazilas)
        .where(eq(upazilas.slug, input.upazilaSlug))
        .limit(1)
      if (!upz) throw ApiError.badRequest("অবৈধ উপজেলা।")
      upazilaId = upz.id
    }

    const [created] = await tx
      .insert(roleDelegations)
      .values({
        userId: input.userId,
        delegatedRole: input.delegatedRole,
        grantedByUserId: actorUserId,
        upazilaId,
        categoryScope: input.category ?? null,
        isActive: true,
        expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
      })
      .returning()

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "ROLE_DELEGATION_CREATED",
      entityType: "role_delegation",
      entityId: created?.id ?? null,
    })

    return created
  })
}

export async function revokeRoleDelegation(
  db: Database,
  delegationId: string,
  actorUserId: string,
) {
  return db.transaction(async (tx) => {
    const [updated] = await tx
      .update(roleDelegations)
      .set({ isActive: false, revokedAt: new Date() })
      .where(eq(roleDelegations.id, delegationId))
      .returning({ id: roleDelegations.id })

    if (!updated) throw ApiError.notFound("ডেলিগেশন খুঁজে পাওয়া যায়নি।")

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "ROLE_DELEGATION_REVOKED",
      entityType: "role_delegation",
      entityId: delegationId,
    })

    return { id: delegationId, revoked: true }
  })
}
