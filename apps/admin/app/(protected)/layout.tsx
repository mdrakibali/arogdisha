import type { ReactNode } from "react"
import { headers } from "next/headers"
import { getSafeRedirectPath } from "@arogdisha/api-client"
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
  await getAdminProfile(path)
  return children
}
