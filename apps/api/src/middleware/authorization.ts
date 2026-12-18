import {
  ROLE_PERMISSIONS,
  type Permission,
  type UserRole,
} from "@arogdisha/contracts"
import { and, eq, gt, isNull, or } from "drizzle-orm"
import { createMiddleware } from "hono/factory"

import { createDatabaseConnection } from "../db"
import { roleDelegations } from "../db/schema"
import type { AppContext } from "../types/env"
import { ApiError } from "../utils/apiError"

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission)
}

export function requireRole(...allowedRoles: readonly UserRole[]) {
  return createMiddleware<AppContext>(async (c, next) => {
    const user = c.get("user")
    if (!user) {
      throw ApiError.unauthorized()
    }

    if (user.status !== "ACTIVE") {
      throw ApiError.forbidden("আপনার অ্যাকাউন্টটি স্থগিত করা হয়েছে।")
    }

    if (!allowedRoles.includes(user.role)) {
      throw ApiError.forbidden()
    }

    await next()
  })
}

export function requirePermission(permission: Permission) {
  return createMiddleware<AppContext>(async (c, next) => {
    const user = c.get("user")
    if (!user) {
      throw ApiError.unauthorized()
    }

    if (user.status !== "ACTIVE") {
      throw ApiError.forbidden("আপনার অ্যাকাউন্টটি স্থগিত করা হয়েছে।")
    }

    if (!hasPermission(user.role, permission)) {
      throw ApiError.forbidden()
    }

    await next()
  })
}

export async function verifyScopedDelegation(
  c: Parameters<Parameters<typeof createMiddleware<AppContext>>[0]>[0],
  scope: { upazilaId?: string; category?: string },
): Promise<boolean> {
  const user = c.get("user")
  if (!user || user.status !== "ACTIVE") {
    return false
  }

  if (user.role === "ADMIN" || user.role === "MODERATOR") {
    return true
  }

  if (user.role !== "VERIFIER" && user.role !== "TRUSTED_CONTRIBUTOR") {
    return false
  }

  const now = new Date()
  const conn = await createDatabaseConnection(c.env)
  try {
    const rows = await conn.db
      .select({ id: roleDelegations.id })
      .from(roleDelegations)
      .where(
        and(
          eq(roleDelegations.userId, user.id),
          eq(roleDelegations.isActive, true),
          isNull(roleDelegations.revokedAt),
          or(
            isNull(roleDelegations.expiresAt),
            gt(roleDelegations.expiresAt, now),
          ),
          ...(scope.upazilaId
            ? [
                or(
                  isNull(roleDelegations.upazilaId),
                  eq(roleDelegations.upazilaId, scope.upazilaId),
                ),
              ]
            : []),
          ...(scope.category
            ? [
                or(
                  isNull(roleDelegations.categoryScope),
                  eq(roleDelegations.categoryScope, scope.category),
                ),
              ]
            : []),
        ),
      )
      .limit(1)

    return rows.length > 0
  } finally {
    await conn.close()
  }
}

