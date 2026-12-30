import {
  ROLE_PERMISSIONS,
  type MeUserDto,
  type UpdateMeInput,
} from "@arogdisha/contracts"
import { and, eq } from "drizzle-orm"

import type { Database } from "../../db"
import { users } from "../../db/schema"
import type { AuthUser } from "../../types/env"
import { ApiError } from "../../utils/apiError"
import { safeProfileImage } from "../../utils/profile-image"
import { assertSafeText } from "../../utils/safe-text"

export function toMeUserDto(user: AuthUser): MeUserDto {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: safeProfileImage(user.image),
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
  assertSafeText(input.name)
  const [updated] = await db
    .update(users)
    .set({ name: input.name, updatedAt: new Date() })
    .where(and(eq(users.id, userId), eq(users.status, "ACTIVE")))
    .returning()

  if (!updated) throw ApiError.forbidden()
  return toMeUserDto(updated)
}
