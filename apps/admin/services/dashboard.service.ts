import "server-only"

import type { AdminNavBadgeCounts } from "@/components/shared/admin-shell-context"
import { adminClients } from "@/lib/api-client"
import { getAdminData, getAdminProfile } from "@/services/session.service"

export async function getDashboard() {
  const [profile, { data: summary }] = await Promise.all([
    getAdminProfile(),
    getAdminData((api) => api.getDashboard()),
  ])
  const recent = profile.permissions.includes("directory:manage")
    ? (await getAdminData((api) => api.listFacilities({ limit: 5 }))).data
    : []
  return { summary, recent }
}

/** Soft-failing badge fetch for navigation chrome on protected routes. */
export async function getNavBadgeCounts(): Promise<AdminNavBadgeCounts | null> {
  try {
    const { admin } = await adminClients()
    const { data } = await admin.getDashboard()
    const { counts } = data
    return {
      submissions: counts.pendingContributions,
      reviews: counts.pendingReviews,
      community: counts.pendingCommunity,
      verification: counts.unverifiedFacilities,
    }
  } catch {
    return null
  }
}
