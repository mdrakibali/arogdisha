import {
  ROLE_PERMISSIONS,
  type MeUserDto,
  type UpdateMeInput,
} from "@arogdisha/contracts"
import { eq } from "drizzle-orm"

import type { Database } from "../../db"
import { accounts, auditEvents, sessions, users } from "../../db/schema"
import type { AuthUser } from "../../types/env"
import { ApiError } from "../../utils/apiError"

export function toMeUserDto(user: AuthUser): MeUserDto {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image ?? null,
    role: user.role,
    status: user.status,
    permissions: [...ROLE_PERMISSIONS[user.role]],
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
    .set({
      name: input.name,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId))
    .returning()

  if (!updated) {
    throw ApiError.notFound("ব্যবহারকারীর প্রোফাইল খুঁজে পাওয়া যায়নি।")
  }

  return toMeUserDto(updated as AuthUser)
}

export async function deleteCurrentUserAccount(
  db: Database,
  userId: string,
): Promise<void> {
  await db.transaction(async (tx) => {
    const [existing] = await tx
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1)

    if (!existing) {
      throw ApiError.notFound("ব্যবহারকারীর অ্যাকাউন্ট খুঁজে পাওয়া যায়নি।")
    }

    await tx.delete(sessions).where(eq(sessions.userId, userId))
    await tx.delete(accounts).where(eq(accounts.userId, userId))

    await tx
      .update(users)
      .set({
        name: "মুছে ফেলা ব্যবহারকারী",
        email: `deleted-${userId}@deleted.local`,
        image: null,
        status: "SUSPENDED",
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))

    await tx.insert(auditEvents).values({
      actorUserId: userId,
      action: "USER_ACCOUNT_ANONYMIZED",
      entityType: "user",
      entityId: userId,
    })
  })
}

