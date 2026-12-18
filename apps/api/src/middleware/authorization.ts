import {
  ROLE_PERMISSIONS,
  type Permission,
  type UserRole,
} from "@arogdisha/contracts"
import {
  and,
  eq,
  exists,
  gt,
  isNotNull,
  isNull,
  or,
  type SQLWrapper,
} from "drizzle-orm"
import { createMiddleware } from "hono/factory"

import type { Database } from "../db"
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

type DelegatedScope = {
  upazilaId?: SQLWrapper | string | null
  category?: SQLWrapper | string | null
}

export function activeDelegationFor(userId: string, delegatedRole: UserRole) {
  return and(
    eq(roleDelegations.userId, userId),
    eq(roleDelegations.delegatedRole, delegatedRole),
    eq(roleDelegations.isActive, true),
    isNull(roleDelegations.revokedAt),
    delegatedRole === "MODERATOR"
      ? or(
          isNotNull(roleDelegations.upazilaId),
          isNotNull(roleDelegations.categoryScope),
        )
      : undefined,
    or(
      isNull(roleDelegations.expiresAt),
      gt(roleDelegations.expiresAt, new Date()),
    ),
  )
}

export function delegatedScopeFilter(
  db: Pick<Database, "select">,
  userId: string,
  delegatedRole: UserRole,
  scope: DelegatedScope,
) {
  return exists(
    db
      .select({ id: roleDelegations.id })
      .from(roleDelegations)
      .where(
        and(
          activeDelegationFor(userId, delegatedRole),
          or(
            isNull(roleDelegations.upazilaId),
            scope.upazilaId == null
              ? undefined
              : eq(roleDelegations.upazilaId, scope.upazilaId),
          ),
          or(
            isNull(roleDelegations.categoryScope),
            scope.category == null
              ? undefined
              : eq(roleDelegations.categoryScope, scope.category),
          ),
        ),
      ),
  )
}
