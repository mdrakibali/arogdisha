import type { UserRole } from "@arogdisha/contracts"

import { ApiError } from "../utils/apiError"

export function assertResourceOwnership(options: {
  ownerUserId: string
  actorUserId: string
  actorRole: UserRole
  allowElevatedRoles?: readonly UserRole[]
}): void {
  if (options.ownerUserId === options.actorUserId) {
    return
  }

  if (options.allowElevatedRoles?.includes(options.actorRole)) {
    return
  }

  throw ApiError.forbidden("এই রেকর্ডে আপনার প্রবেশের অনুমতি নেই।")
}

