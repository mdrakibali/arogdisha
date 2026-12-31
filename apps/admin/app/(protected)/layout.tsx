import type { ReactNode } from "react"
import { headers } from "next/headers"
import { getSafeRedirectPath } from "@arogdisha/api-client"
import { AdminShellMetaSync } from "@/components/shared/admin-shell-context"
import { getNavBadgeCounts } from "@/services/dashboard.service"
import { getAdminProfile } from "@/services/session.service"

export const dynamic = "force-dynamic"

export default async function AdminLayout({
  children,
}: {
  children: ReactNode
}) {
  const path = getSafeRedirectPath(
    (await headers()).get("x-arogdisha-admin-route"),
    "/",
  )
  const profile = await getAdminProfile(path)
  const counts = await getNavBadgeCounts()
  return (
    <>
      <AdminShellMetaSync
        user={{
          name: profile.name,
          image: profile.image ?? null,
          role: profile.role,
        }}
        counts={counts}
      />
      {children}
    </>
  )
}
