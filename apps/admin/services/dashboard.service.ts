import "server-only"

import { getAdminData, getAdminProfile } from "@/services/session.service"

export async function getDashboard() {
  const [profile, { data: summary }] = await Promise.all([
    getAdminProfile(),
    getAdminData((api) => api.getDashboard()),
  ])
  const recent = profile.permissions.includes("directory:manage")
    ? (await getAdminData((api) => api.listFacilities({ limit: 5 }))).data
    : []
  return {
    summary,
    recent,
    canReadAudit: profile.permissions.includes("audit:read"),
  }
}
