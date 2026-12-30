import {
  ROLE_PERMISSIONS,
  type Permission,
  type UserRole,
} from "@arogdisha/contracts"
import { createMiddleware } from "hono/factory"

import type { AppContext, AuthUser } from "../types/env"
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

/** For services that change or read what only an admin may. */
export function assertAdmin(actor: Pick<AuthUser, "role">) {
  if (actor.role !== "ADMIN") throw ApiError.forbidden()
}
