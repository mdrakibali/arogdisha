import "server-only"

import { AdminVerificationInputSchema } from "@arogdisha/contracts"
import {
  adminQuery,
  verificationFilter,
  type AdminSearchParams,
} from "@/lib/admin-query"
import { getAdminData } from "@/services/session.service"

export async function getVerification(searchParams: AdminSearchParams) {
  const { q, page, limit, get, upazila } = await adminQuery(searchParams)
  const entityType = AdminVerificationInputSchema.shape.entityType.safeParse(
    get("type"),
  ).data
  return getAdminData(async (api) => {
    const queue = await api.getVerificationQueue({
      q,
      page,
      limit,
      upazila,
      entityType,
      verificationStatus: verificationFilter(get("status")),
    })
    const active =
      queue.data.find(({ entityId }) => entityId === get("id")) ?? queue.data[0]
    const sources = active ? (await api.listSources()).data : []
    return { queue, active, sources }
  }, "/verification")
}
