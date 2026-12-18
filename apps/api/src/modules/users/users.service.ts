import {
  ROLE_PERMISSIONS,
  type MeDelegation,
  type MeUserDto,
  type UpdateMeInput,
} from "@arogdisha/contracts"
import { and, asc, eq, gt, isNull, or } from "drizzle-orm"

import type { Database } from "../../db"
import { roleDelegations, upazilas, users } from "../../db/schema"
import type { AuthUser } from "../../types/env"
import { ApiError } from "../../utils/apiError"

function safeProfileImage(value: string | null | undefined): string | null {
  if (!value) return null
  const url = URL.parse(value)
  return url?.protocol === "https:" && !url.username && !url.password
    ? url.href
    : null
}

/** Active, unexpired scoped delegations granted to the user. */
export async function listMyActiveDelegations(
  db: Database,
  userId: string,
): Promise<MeDelegation[]> {
  const rows = await db
    .select({
      delegatedRole: roleDelegations.delegatedRole,
      upazilaSlug: upazilas.slug,
      category: roleDelegations.categoryScope,
      expiresAt: roleDelegations.expiresAt,
    })
    .from(roleDelegations)
    .leftJoin(upazilas, eq(roleDelegations.upazilaId, upazilas.id))
    .where(
      and(
        eq(roleDelegations.userId, userId),
        eq(roleDelegations.isActive, true),
        isNull(roleDelegations.revokedAt),
        or(
          isNull(roleDelegations.expiresAt),
          gt(roleDelegations.expiresAt, new Date()),
        ),
      ),
    )
    .orderBy(asc(roleDelegations.createdAt))
    .limit(50)

  return rows.map((row) => ({
    delegatedRole: row.delegatedRole,
    upazilaSlug: row.upazilaSlug ?? null,
    category: row.category ?? null,
    expiresAt: row.expiresAt?.toISOString() ?? null,
  }))
}

export function toMeUserDto(
  user: AuthUser,
  delegations?: MeDelegation[],
): MeUserDto {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: safeProfileImage(user.image),
    role: user.role,
    status: user.status,
    permissions: [...ROLE_PERMISSIONS[user.role]],
    ...(delegations ? { delegations } : {}),
    createdAt: user.createdAt.toISOString(),
  }
}

export async function updateCurrentUserProfile(
  db: Database,
  userId: string,
  input: UpdateMeInput,
): Promise<MeUserDto> {
  const [updated] = await db
    .update(users)
    .set({ name: input.name, updatedAt: new Date() })
    .where(and(eq(users.id, userId), eq(users.status, "ACTIVE")))
    .returning()

  if (!updated) throw ApiError.forbidden()
  return toMeUserDto(updated)
}
