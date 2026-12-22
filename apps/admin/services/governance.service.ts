import "server-only"

import {
  AccountStatusSchema,
  UserRoleSchema,
  AdminAuditEventsQuerySchema,
} from "@arogdisha/contracts"
import { adminQuery, type AdminSearchParams } from "@/lib/admin-query"
import { getAdminData } from "@/services/session.service"

export async function getUsers(searchParams: AdminSearchParams) {
  const { get, page, limit, q } = await adminQuery(searchParams)
  return getAdminData(
    (admin) =>
      admin.getUsers(page, limit, {
        q,
        role: UserRoleSchema.safeParse(get("role")).data,
        status: AccountStatusSchema.safeParse(get("status")).data,
      }),
    "/contributors",
  )
}

export async function getAuditEvents(searchParams: AdminSearchParams) {
  const { get, page, limit, q } = await adminQuery(searchParams)
  const raw = AdminAuditEventsQuerySchema.safeParse({
    action: get("status") || undefined,
    entityType: get("area") || undefined,
    from: get("from") || undefined,
    to: get("to") || undefined,
  })
  const { action, entityType, from, to } = raw.success ? raw.data : {}
  return getAdminData(
    (admin) =>
      admin.getAuditEvents(page, limit, { q, action, entityType, from, to }),
    "/audit-log",
  )
}
