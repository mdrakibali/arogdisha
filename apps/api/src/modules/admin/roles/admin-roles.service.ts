import type { AdminRoleDelegationInput } from "@arogdisha/contracts"
import { and, desc, eq, gt, isNull, or } from "drizzle-orm"

import type { Database } from "../../../db"
import {
  auditEvents,
  roleDelegations,
  upazilas,
  users,
} from "../../../db/schema"
import { ApiError } from "../../../utils/apiError"
import { lockAdminGovernance } from "../admin-governance"

export async function listRoleDelegations(db: Database) {
  const rows = await db
    .select({
      id: roleDelegations.id,
      userId: roleDelegations.userId,
      userName: users.name,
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
    .where(
      and(
        eq(users.status, "ACTIVE"),
        eq(roleDelegations.isActive, true),
        isNull(roleDelegations.revokedAt),
        or(
          isNull(roleDelegations.expiresAt),
          gt(roleDelegations.expiresAt, new Date()),
        ),
      ),
    )
    .orderBy(desc(roleDelegations.createdAt), desc(roleDelegations.id))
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
    await lockAdminGovernance(tx, actorUserId)
    const expiresAt = input.expiresAt ? new Date(input.expiresAt) : null
    const now = new Date()
    if (expiresAt && expiresAt <= now) {
      throw ApiError.badRequest("ডেলিগেশনের মেয়াদ ভবিষ্যতের কোনো সময় হতে হবে।")
    }

    const [target] = await tx
      .select({ id: users.id, status: users.status })
      .from(users)
      .where(eq(users.id, input.userId))
      .limit(1)
    if (!target) throw ApiError.notFound("ব্যবহারকারী খুঁজে পাওয়া যায়নি।")
    if (target.status !== "ACTIVE") {
      throw ApiError.conflict("স্থগিত অ্যাকাউন্টে দায়িত্ব ডেলিগেশন করা যাবে না।")
    }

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

    const [duplicate] = await tx
      .select({ id: roleDelegations.id })
      .from(roleDelegations)
      .where(
        and(
          eq(roleDelegations.userId, input.userId),
          eq(roleDelegations.delegatedRole, input.delegatedRole),
          eq(roleDelegations.isActive, true),
          isNull(roleDelegations.revokedAt),
          or(
            isNull(roleDelegations.expiresAt),
            gt(roleDelegations.expiresAt, now),
          ),
          upazilaId
            ? eq(roleDelegations.upazilaId, upazilaId)
            : isNull(roleDelegations.upazilaId),
          input.category
            ? eq(roleDelegations.categoryScope, input.category)
            : isNull(roleDelegations.categoryScope),
        ),
      )
      .limit(1)
    if (duplicate) throw ApiError.conflict("একই দায়িত্ব ডেলিগেশন সক্রিয় আছে।")

    const [created] = await tx
      .insert(roleDelegations)
      .values({
        userId: input.userId,
        delegatedRole: input.delegatedRole,
        grantedByUserId: actorUserId,
        upazilaId,
        categoryScope: input.category ?? null,
        isActive: true,
        expiresAt,
      })
      .returning({
        id: roleDelegations.id,
        userId: roleDelegations.userId,
        upazilaId: roleDelegations.upazilaId,
        delegatedRole: roleDelegations.delegatedRole,
        categoryScope: roleDelegations.categoryScope,
        isActive: roleDelegations.isActive,
        expiresAt: roleDelegations.expiresAt,
        createdAt: roleDelegations.createdAt,
      })

    if (!created) throw ApiError.internal()

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "ROLE_DELEGATION_CREATED",
      entityType: "role_delegation",
      entityId: created.id,
    })

    return {
      ...created,
      expiresAt: created.expiresAt?.toISOString() ?? null,
      createdAt: created.createdAt.toISOString(),
    }
  })
}

export async function revokeRoleDelegation(
  db: Database,
  delegationId: string,
  actorUserId: string,
) {
  return db.transaction(async (tx) => {
    await lockAdminGovernance(tx, actorUserId)
    const [updated] = await tx
      .update(roleDelegations)
      .set({ isActive: false, revokedAt: new Date() })
      .where(
        and(
          eq(roleDelegations.id, delegationId),
          isNull(roleDelegations.revokedAt),
        ),
      )
      .returning({ id: roleDelegations.id })

    if (!updated) {
      const [existing] = await tx
        .select({ id: roleDelegations.id })
        .from(roleDelegations)
        .where(eq(roleDelegations.id, delegationId))
        .limit(1)
      if (!existing) throw ApiError.notFound("ডেলিগেশন খুঁজে পাওয়া যায়নি।")
      return { id: delegationId, revoked: true }
    }

    await tx.insert(auditEvents).values({
      actorUserId,
      action: "ROLE_DELEGATION_REVOKED",
      entityType: "role_delegation",
      entityId: delegationId,
    })

    return { id: delegationId, revoked: true }
  })
}
